package medireach_backend.ocr;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.stereotype.Component;

// Lightweight, rule-based categorization by keyword match on the medicine name —
// matches the "lightweight AI" requirement, not a trained classifier.
@Component
public class MedicineCategorizer {

    private static final Map<String, List<String>> CATEGORY_KEYWORDS = new LinkedHashMap<>();

    static {
        CATEGORY_KEYWORDS.put("Pain Relief", List.of(
                "paracetamol", "acetaminophen", "ibuprofen", "aspirin",
                "diclofenac", "naproxen", "painkiller"
        ));
        CATEGORY_KEYWORDS.put("Antibiotics", List.of(
                "amoxicillin", "azithromycin", "ciprofloxacin", "doxycycline",
                "penicillin", "cephalexin", "metronidazole"
        ));
        CATEGORY_KEYWORDS.put("Cold & Flu", List.of(
                "cetirizine", "loratadine", "cough", "cold", "flu",
                "decongestant", "antihistamine"
        ));
        CATEGORY_KEYWORDS.put("Vitamins", List.of(
                "vitamin", "multivitamin", "supplement", "calcium", "zinc", "iron"
        ));
    }

    public String categorize(String medicineName) {

        if (medicineName == null || medicineName.isBlank()) {
            return "Other";
        }

        String lower = medicineName.toLowerCase(Locale.ROOT);

        for (Map.Entry<String, List<String>> entry : CATEGORY_KEYWORDS.entrySet()) {

            for (String keyword : entry.getValue()) {

                if (lower.contains(keyword)) {
                    return entry.getKey();
                }
            }
        }

        return "Other";
    }
}
