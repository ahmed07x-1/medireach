package medireach_backend.ocr;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PhotoStorageService {

    private final String uploadDir;

    public PhotoStorageService(
            @Value("${app.upload-dir:uploads/donations}") String uploadDir) {

        this.uploadDir = uploadDir;
    }

    public StoredPhoto store(MultipartFile photo) {

        if (photo == null || photo.isEmpty()) {
            throw new RuntimeException("Photo file is required");
        }

        String contentType = photo.getContentType();

        if (contentType == null || !contentType.startsWith("image/")) {
            throw new RuntimeException("Uploaded file must be an image");
        }

        try {
            Path directory = Path.of(uploadDir);
            Files.createDirectories(directory);

            String fileName = UUID.randomUUID() + extractExtension(photo.getOriginalFilename());
            Path destination = directory.resolve(fileName);

            photo.transferTo(destination);

            return new StoredPhoto("/uploads/donations/" + fileName);

        } catch (IOException e) {
            throw new RuntimeException("Failed to save uploaded photo", e);
        }
    }

    private String extractExtension(String originalFilename) {

        if (originalFilename == null || !originalFilename.contains(".")) {
            return "";
        }

        return originalFilename.substring(originalFilename.lastIndexOf('.'));
    }
}
