package medireach_backend.ocr;

// Thrown when the Cloud Vision OCR call itself can't be completed -
// missing/invalid API key, no network, or the service returning an
// error. Deliberately separate from a plain RuntimeException so it can
// be mapped to HTTP 503 (a transient infrastructure problem) instead of
// 400 (a bad request from the client) - the photo the donor uploaded
// was perfectly valid, the OCR service just couldn't be reached.
public class OcrServiceUnavailableException extends RuntimeException {

    public OcrServiceUnavailableException(String message) {
        super(message);
    }
}
