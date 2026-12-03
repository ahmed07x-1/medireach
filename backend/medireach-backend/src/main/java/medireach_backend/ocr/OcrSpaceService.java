package medireach_backend.ocr;

import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Iterator;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

// Sends a medicine photo to OCR.space's free OCR API and returns the raw
// text it read off the image.
//
// Chosen over Google Cloud Vision specifically because it has a genuinely
// free tier that doesn't require a credit card on file (25,000
// requests/month, 500/day) - Cloud Vision requires billing to be enabled
// even to stay within its free 1,000/month allotment.
//
// Trade-off: the free tier caps uploads at 1MB. Real phone camera photos
// are usually 5-15MB, so this class compresses a copy of the photo
// before sending it to OCR.space - the original, full-quality photo is
// still what gets stored and shown to Verifiers/NGOs (see
// MedicineScanService, which extracts text before storing).
@Service
public class OcrSpaceService {

    private static final String OCR_SPACE_URL = "https://api.ocr.space/parse/image";

    // Stay comfortably under the free tier's 1MB cap - leaves headroom
    // since the limit is on the raw image, not the base64/form-encoded
    // payload this ends up inside.
    private static final int MAX_UPLOAD_BYTES = 900_000;

    private static final int MAX_LONGEST_EDGE = 1800;

    private final String apiKey;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public OcrSpaceService(
            @Value("${ocr.space.api-key:}") String apiKey) {

        this.apiKey = apiKey;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();

        this.objectMapper = new ObjectMapper();
    }

    public String extractText(MultipartFile photo) {

        if (apiKey == null || apiKey.isBlank()) {
            throw new OcrServiceUnavailableException(
                    "OCR is not configured on the server. "
                            + "An OCR.space API key must be set in ocr.space.api-key."
            );
        }

        String base64Image = buildBase64DataUri(photo);

        String formBody =
                "apikey=" + urlEncode(apiKey)
                        + "&language=eng"
                        + "&OCREngine=2"
                        + "&scale=true"
                        + "&base64Image=" + urlEncode(base64Image);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(OCR_SPACE_URL))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(formBody))
                .timeout(Duration.ofSeconds(30))
                .build();

        HttpResponse<String> response;

        try {
            response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        } catch (IOException | InterruptedException e) {

            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }

            throw new OcrServiceUnavailableException(
                    "Could not reach the OCR service. Please check your "
                            + "internet connection and try again."
            );
        }

        if (response.statusCode() != 200) {
            throw new OcrServiceUnavailableException(
                    "The OCR service returned an error (HTTP "
                            + response.statusCode()
                            + "). Please try again in a moment."
            );
        }

        return parseExtractedText(response.body());
    }

    // =====================================================
    // IMAGE PREP
    // =====================================================

    private String buildBase64DataUri(MultipartFile photo) {

        byte[] originalBytes;

        try {
            originalBytes = photo.getBytes();

        } catch (IOException e) {
            throw new RuntimeException("Unable to read the uploaded photo", e);
        }

        byte[] uploadBytes = originalBytes.length <= MAX_UPLOAD_BYTES
                ? originalBytes
                : compressToFit(originalBytes);

        return "data:image/jpeg;base64,"
                + Base64.getEncoder().encodeToString(uploadBytes);
    }

    private byte[] compressToFit(byte[] originalBytes) {

        BufferedImage source;

        try {
            source = ImageIO.read(new ByteArrayInputStream(originalBytes));

        } catch (IOException e) {
            throw new RuntimeException("Unable to decode the uploaded photo", e);
        }

        if (source == null) {
            // Not a format ImageIO can decode - send the original as-is
            // and let OCR.space return its own clear error if it can't
            // handle it either, rather than guessing further here.
            return originalBytes;
        }

        BufferedImage rgbImage = toBoundedRgbImage(source);

        float quality = 0.9f;
        byte[] candidate = encodeAsJpeg(rgbImage, quality);

        while (candidate.length > MAX_UPLOAD_BYTES && quality > 0.3f) {
            quality -= 0.1f;
            candidate = encodeAsJpeg(rgbImage, quality);
        }

        return candidate;
    }

    /*
     * Draws the source image onto a fresh RGB (no alpha) image, capped
     * to MAX_LONGEST_EDGE on its longest side. Re-drawing to plain RGB
     * is also what avoids "bogus input colorspace" failures the JPEG
     * writer throws on images with an alpha channel (e.g. PNGs).
     */
    private BufferedImage toBoundedRgbImage(BufferedImage source) {

        int width = source.getWidth();
        int height = source.getHeight();
        int longestEdge = Math.max(width, height);

        if (longestEdge > MAX_LONGEST_EDGE) {
            double scale = (double) MAX_LONGEST_EDGE / longestEdge;
            width = (int) Math.round(width * scale);
            height = (int) Math.round(height * scale);
        }

        BufferedImage rgbImage = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);

        Graphics2D g = rgbImage.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g.drawImage(source, 0, 0, width, height, null);
        g.dispose();

        return rgbImage;
    }

    private byte[] encodeAsJpeg(BufferedImage image, float quality) {

        Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName("jpg");

        if (!writers.hasNext()) {
            throw new RuntimeException("No JPEG writer available on this server");
        }

        ImageWriter writer = writers.next();
        ImageWriteParam param = writer.getDefaultWriteParam();
        param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
        param.setCompressionQuality(quality);

        ByteArrayOutputStream output = new ByteArrayOutputStream();

        try (ImageOutputStream ios = ImageIO.createImageOutputStream(output)) {
            writer.setOutput(ios);
            writer.write(null, new IIOImage(image, null, null), param);

        } catch (IOException e) {
            throw new RuntimeException("Failed to compress photo for OCR", e);

        } finally {
            writer.dispose();
        }

        return output.toByteArray();
    }

    // =====================================================
    // RESPONSE PARSING
    // =====================================================

    private String urlEncode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private String parseExtractedText(String responseBody) {

        JsonNode root;

        try {
            root = objectMapper.readTree(responseBody);

        } catch (Exception e) {
            throw new OcrServiceUnavailableException(
                    "Received an unreadable response from the OCR service."
            );
        }

        if (root.path("IsErroredOnProcessing").asBoolean(false)) {
            throw new OcrServiceUnavailableException(
                    "The OCR service reported an error: " + extractErrorMessage(root)
            );
        }

        JsonNode parsedResults = root.path("ParsedResults");

        if (!parsedResults.isArray() || parsedResults.isEmpty()) {
            return "";
        }

        return parsedResults.get(0).path("ParsedText").asText("");
    }

    private String extractErrorMessage(JsonNode root) {

        JsonNode errorNode = root.path("ErrorMessage");

        if (errorNode.isArray() && !errorNode.isEmpty()) {
            return errorNode.get(0).asText("unknown error");
        }

        if (errorNode.isTextual()) {
            return errorNode.asText();
        }

        return "unknown error";
    }
}
