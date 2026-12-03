package medireach_backend.ocr;

import java.time.LocalDate;

public class ParsedMedicineInfo {

    private final String name;
    private final LocalDate expiryDate;

    public ParsedMedicineInfo(String name, LocalDate expiryDate) {
        this.name = name;
        this.expiryDate = expiryDate;
    }

    public String getName() {
        return name;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public String toString() {
        return "ParsedMedicineInfo{name='" + name + "', expiryDate=" + expiryDate + "}";
    }
}
