package medireach_backend.ocr;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/donor/donations")
public class OcrController {

    private final MedicineScanService medicineScanService;

    public OcrController(MedicineScanService medicineScanService) {
        this.medicineScanService = medicineScanService;
    }

    // Donor uploads a photo here BEFORE the real POST /api/donations submission,
    // to preview the AI-read name/category/expiry and confirm or correct them.
    // OCR runs server-side via OCR.space (see OcrSpaceService) - the frontend
    // just uploads the raw photo.
    @PostMapping(value = "/scan", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MedicineScanResponse> scanMedicinePhoto(
            @RequestParam("photo") MultipartFile photo) {

        return ResponseEntity.ok(medicineScanService.scan(photo));
    }
}
