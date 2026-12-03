package medireach_backend.ocr;

import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MedicineScanService {

    // Same near-expiry window the Verifier flow uses for its own warnings.
    private static final int NEAR_EXPIRY_DAYS = 90;

    private final PhotoStorageService photoStorageService;
    private final OcrSpaceService ocrSpaceService;
    private final MedicineTextParser medicineTextParser;
    private final MedicineCategorizer medicineCategorizer;

    public MedicineScanService(
            PhotoStorageService photoStorageService,
            OcrSpaceService ocrSpaceService,
            MedicineTextParser medicineTextParser,
            MedicineCategorizer medicineCategorizer) {

        this.photoStorageService = photoStorageService;
        this.ocrSpaceService = ocrSpaceService;
        this.medicineTextParser = medicineTextParser;
        this.medicineCategorizer = medicineCategorizer;
    }

    // DONOR uploads photo -> backend sends it to OCR.space, which reads the
    // text off the image -> parsed into name + expiry -> backend (not AI)
    // decides valid/near-expiry/expired -> backend categorizes.
    //
    // OCR text is extracted before the photo is stored: MultipartFile
    // implementations aren't guaranteed to support reading bytes again
    // after transferTo() has moved/consumed the underlying file.
    public MedicineScanResponse scan(MultipartFile photo) {

        String ocrText = ocrSpaceService.extractText(photo);

        StoredPhoto storedPhoto = photoStorageService.store(photo);

        ParsedMedicineInfo parsed = medicineTextParser.parse(ocrText);

        String category = medicineCategorizer.categorize(parsed.getName());

        boolean flagged = isFlagged(parsed.getExpiryDate());
        String flagReason = flagReason(parsed.getExpiryDate());

        return new MedicineScanResponse(
                parsed.getName(),
                category,
                parsed.getExpiryDate(),
                storedPhoto.getUrl(),
                flagged,
                flagReason,
                buildMessage(parsed.getExpiryDate(), flagReason)
        );
    }

    private boolean isFlagged(LocalDate expiryDate) {

        if (expiryDate == null) {
            return false;
        }

        LocalDate today = LocalDate.now();

        return expiryDate.isBefore(today)
                || !expiryDate.isAfter(today.plusDays(NEAR_EXPIRY_DAYS));
    }

    private String flagReason(LocalDate expiryDate) {

        if (expiryDate == null) {
            return null;
        }

        LocalDate today = LocalDate.now();

        if (expiryDate.isBefore(today)) {
            return "Expired";
        }

        if (!expiryDate.isAfter(today.plusDays(NEAR_EXPIRY_DAYS))) {
            return "Near-expiry date";
        }

        return null;
    }

    private String buildMessage(LocalDate expiryDate, String flagReason) {

        if (expiryDate == null) {
            return "Could not detect an expiry date from the photo - please enter it manually.";
        }

        if ("Expired".equals(flagReason)) {
            return "This medicine has expired and cannot be donated.";
        }

        if ("Near-expiry date".equals(flagReason)) {
            return "This medicine is close to expiry. It can still be donated, but please confirm the date.";
        }

        return "Valid Donation";
    }
}
