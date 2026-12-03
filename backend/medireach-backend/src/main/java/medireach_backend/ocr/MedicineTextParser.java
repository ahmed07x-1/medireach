package medireach_backend.ocr;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

// Converts OCR text from a medicine photo into:
// 1. Best-guess medicine name
// 2. Expiry date
//
// OCR itself is performed in the frontend using Tesseract.js.
// This class parses and interprets the OCR text.
@Component
public class MedicineTextParser {

    /*
     * Separator between date components as printed on real medicine
     * packaging is usually "/", but Tesseract frequently misreads the thin
     * printed slash as a dash, dot, or plain whitespace - so all of those
     * are accepted here rather than only "/".
     */
    private static final String SEP = "[/\\-. ]";

    private static final Pattern DAY_MONTH_YEAR =
            Pattern.compile(
                    "\\b([0-2]?[0-9]|3[01])" + SEP + "(0[1-9]|1[0-2])" + SEP + "(20\\d{2})\\b"
            );

    private static final Pattern MONTH_YEAR =
            Pattern.compile(
                    "\\b(0[1-9]|1[0-2])" + SEP + "(20\\d{2})\\b"
            );

    private static final Pattern YEAR_MONTH =
            Pattern.compile(
                    "\\b(20\\d{2})" + SEP + "(0[1-9]|1[0-2])\\b"
            );

    private static final Pattern MONTH_NAME_YEAR =
            Pattern.compile(
                    "\\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?\\s+(20\\d{2})\\b",
                    Pattern.CASE_INSENSITIVE
            );

    /*
     * Fallback patterns for a 2-digit year, e.g. "EXP 06/28" instead of
     * "EXP 06/2028" - common on smaller medicine strips/blister packs
     * where there isn't room to print the full year. Only tried after
     * every 4-digit-year pattern above has failed, since a 2-digit
     * number after a slash is more ambiguous (could be a dosage ratio,
     * a batch fragment, etc.).
     */
    private static final Pattern DAY_MONTH_YEAR_SHORT =
            Pattern.compile(
                    "\\b([0-2]?[0-9]|3[01])" + SEP + "(0[1-9]|1[0-2])" + SEP + "(\\d{2})\\b"
            );

    private static final Pattern MONTH_YEAR_SHORT =
            Pattern.compile(
                    "\\b(0[1-9]|1[0-2])" + SEP + "(\\d{2})\\b"
            );

    /*
     * Words which strongly indicate that a line contains
     * a medicine/product name.
     */
    private static final String[] MEDICINE_FORM_WORDS = {
            "tablet",
            "tablets",
            "tab",
            "capsule",
            "capsules",
            "cap",
            "syrup",
            "suspension",
            "injection",
            "injectable",
            "cream",
            "ointment",
            "gel",
            "drops",
            "drop",
            "solution",
            "powder",
            "lotion",
            "spray",
            "inhaler",
            "respules",
            "softgel",
            "granules"
    };

    /*
     * Packaging / manufacturing labels which should
     * never be selected as medicine name.
     */
    private static final String[] NOISE_WORDS = {
            "exp",
            "expiry",
            "expires",
            "mfg",
            "manufactured",
            "batch",
            "batch no",
            "lot",
            "mrp",
            "price",
            "marketed",
            "manufactured by",
            "marketed by",
            "warning",
            "prescription",
            "composition",
            "each",
            "contains",
            "dosage",
            "dose",
            "store",
            "storage",
            "keep out",
            "protect from",
            "schedule",
            "lic no",
            "licence",
            "license"
    };

    public ParsedMedicineInfo parse(String rawText) {

        if (rawText == null || rawText.isBlank()) {
            return new ParsedMedicineInfo(null, null);
        }

        String name = extractMedicineName(rawText);
        LocalDate expiryDate = extractExpiryDate(rawText);

        return new ParsedMedicineInfo(name, expiryDate);
    }

    /*
     * Find the most likely medicine name.
     *
     * Instead of simply taking the first OCR line,
     * we score every line and choose the strongest candidate.
     */
    private String extractMedicineName(String rawText) {

        String bestCandidate = null;
        int bestScore = Integer.MIN_VALUE;

        for (String line : rawText.split("\\r?\\n")) {

            String cleaned = cleanLine(line);

            if (cleaned.isEmpty()) {
                continue;
            }

            if (looksLikeNoiseLine(cleaned)) {
                continue;
            }

            int score = scoreMedicineCandidate(cleaned);

            if (score > bestScore) {
                bestScore = score;
                bestCandidate = cleaned;
            }
        }

        /*
         * Only return a candidate if it looks reasonably
         * like a medicine/product name.
         */
        if (bestCandidate != null && bestScore >= 2) {
            return bestCandidate;
        }

        /*
         * Fallback:
         * choose the first reasonable text line.
         */
        for (String line : rawText.split("\\r?\\n")) {

            String cleaned = cleanLine(line);

            if (!cleaned.isEmpty()
                    && !looksLikeNoiseLine(cleaned)
                    && containsUsefulText(cleaned)) {

                return cleaned;
            }
        }

        return null;
    }

    private String cleanLine(String line) {

        String cleaned = line.trim();

        /*
         * Remove OCR bullets and unnecessary symbols
         * from the beginning/end of the line.
         */
        cleaned = cleaned.replaceAll("^[^A-Za-z0-9]+", "");
        cleaned = cleaned.replaceAll("[^A-Za-z0-9%+().\\-/ ]+$", "");

        /*
         * Remove excessive spaces.
         */
        cleaned = cleaned.replaceAll("\\s+", " ").trim();

        return cleaned;
    }

    private int scoreMedicineCandidate(String line) {

        String lower = line.toLowerCase(Locale.ROOT);

        int score = 0;

        /*
         * Strong signal:
         * Tablet / Capsule / Syrup etc.
         */
        for (String word : MEDICINE_FORM_WORDS) {

            if (lower.contains(word)) {
                score += 5;
            }
        }

        /*
         * Medicine names commonly contain a dosage,
         * e.g. 400 mg, 500 mg, 10 mg.
         */
        if (lower.matches(".*\\b\\d+\\s*(mg|g|mcg|ml|%|iu)\\b.*")) {
            score += 3;
        }

        /*
         * "IP", "USP", "BP" are common medicine-label
         * indicators.
         */
        if (lower.matches(".*\\b(ip|usp|bp)\\b.*")) {
            score += 2;
        }

        /*
         * A useful medicine name generally has letters.
         */
        if (containsUsefulText(line)) {
            score += 1;
        }

        /*
         * Very short OCR garbage gets penalized.
         */
        if (line.length() < 4) {
            score -= 3;
        }

        /*
         * Very long manufacturing/instruction lines
         * are unlikely to be the medicine name.
         */
        if (line.length() > 70) {
            score -= 3;
        }

        return score;
    }

    private boolean looksLikeNoiseLine(String line) {

        String lower = line.toLowerCase(Locale.ROOT);

        for (String noise : NOISE_WORDS) {

            if (lower.startsWith(noise)
                    || lower.contains(" " + noise + " ")) {
                return true;
            }
        }

        /*
         * Lines containing expiry/manufacturing patterns
         * are not medicine names.
         */
        if (DAY_MONTH_YEAR.matcher(line).find()
                || MONTH_YEAR.matcher(line).find()
                || YEAR_MONTH.matcher(line).find()
                || MONTH_NAME_YEAR.matcher(line).find()) {

            /*
             * If the line is primarily an expiry/manufacturing
             * line, ignore it.
             */
            if (lower.startsWith("exp")
                    || lower.startsWith("mfg")
                    || lower.startsWith("batch")
                    || lower.startsWith("lot")) {

                return true;
            }
        }

        /*
         * Ignore lines without letters.
         */
        return !containsUsefulText(line);
    }

    private boolean containsUsefulText(String line) {

        return line.chars().anyMatch(Character::isLetter);
    }

    /*
     * Extract expiry date.
     *
     * Supported examples:
     *
     * 06/2028
     * 06-2028
     * 06.2028
     * 2028/06
     * 2028-06
     * 15/06/2028
     * Jun 2028
     * June 2028
     */
    /*
     * Words identifying a line as the manufacturing/packaging date
     * rather than the expiry date. Medicine packaging almost always
     * prints both, e.g.:
     *
     *   Mfg Date: 04/2025
     *   Exp Date: 04/2028
     *
     * and since the mfg date is conventionally printed first, a naive
     * "find the first date-shaped text in the whole OCR blob" search
     * would silently return the manufacturing date instead of the
     * expiry date.
     */
    private static final String[] MANUFACTURE_LABEL_WORDS = {
            "mfg", "mfd", "manufactured", "manufacture date", "packed on", "pkd"
    };

    private static final String[] EXPIRY_LABEL_WORDS = {
            "exp", "expiry", "expires", "best before", "use before", "use by"
    };

    private LocalDate extractExpiryDate(String rawText) {

        /*
         * Tier 1: lines explicitly labeled as the expiry date (and not
         * also labeled as the manufacture date, in case a single line
         * mentions both). This is checked first and, if it yields a
         * date, wins outright - even a less-specific match here (e.g.
         * a bare month/year) is more trustworthy than a fully-specific
         * match found later in an unlabeled or wrongly-labeled line.
         */
        String expiryLabeledLines = linesMatching(rawText, EXPIRY_LABEL_WORDS, MANUFACTURE_LABEL_WORDS);
        LocalDate found = attemptExtraction(expiryLabeledLines);
        if (found != null) return found;

        /*
         * Tier 2: the whole text, but with manufacture-labeled lines
         * removed, so a stray mfg date can't be mistaken for the
         * expiry date when no line was clearly labeled "exp".
         */
        String withoutManufactureLines = linesExcluding(rawText, MANUFACTURE_LABEL_WORDS);
        found = attemptExtraction(withoutManufactureLines);
        if (found != null) return found;

        /*
         * Tier 3: last resort - the complete, unfiltered OCR text.
         */
        return attemptExtraction(rawText);
    }

    /*
     * Runs the full date-pattern cascade (most specific to least
     * specific, raw text then OCR-digit-normalized text) against a
     * single block of text.
     */
    private LocalDate attemptExtraction(String text) {

        if (text.isBlank()) {
            return null;
        }

        /*
         * Tesseract commonly misreads a printed "0" as the letter "O"
         * and a printed "1" as "I" or "l" inside a date, e.g.
         * "EXP O6/2O28" instead of "EXP 06/2028". A normalized copy
         * folds those specific letters back into digits - this only
         * affects the copy used for date matching, never the text used
         * for the medicine name.
         */
        String normalized = normalizeOcrDigits(text);

        /*
         * Try every pattern from most specific (full day/month/year) to
         * least specific, checking the raw text and the normalized text
         * at each specificity level before moving on. This matters: if
         * only the day digit was misread, the raw text can still produce
         * a *valid but less precise* month/year match (e.g. defaulting
         * to end-of-month), which would otherwise "win" over the more
         * precise day/month/year match that only appears once normalized.
         */
        LocalDate found = findDayMonthYear(text);
        if (found != null) return found;

        found = findDayMonthYear(normalized);
        if (found != null) return found;

        found = findMonthYearOrMonthName(text);
        if (found != null) return found;

        found = findMonthYearOrMonthName(normalized);
        if (found != null) return found;

        /*
         * Last resort: a 2-digit year, e.g. "EXP 06/28". Tried only
         * once every 4-digit-year pattern above has failed on both the
         * raw and the normalized text.
         */
        found = findDateWithShortYear(text);
        if (found != null) return found;

        return findDateWithShortYear(normalized);
    }

    /*
     * Joins every line containing at least one of `include` and none of
     * `exclude` (case-insensitive substring match). Used to isolate
     * expiry-labeled lines from manufacture-labeled ones.
     */
    private String linesMatching(String text, String[] include, String[] exclude) {

        StringBuilder result = new StringBuilder();

        for (String line : text.split("\\r?\\n")) {

            String lower = line.toLowerCase(Locale.ROOT);

            boolean hasIncluded = false;
            for (String word : include) {
                if (lower.contains(word)) {
                    hasIncluded = true;
                    break;
                }
            }

            if (!hasIncluded) {
                continue;
            }

            boolean hasExcluded = false;
            for (String word : exclude) {
                if (lower.contains(word)) {
                    hasExcluded = true;
                    break;
                }
            }

            if (!hasExcluded) {
                result.append(line).append('\n');
            }
        }

        return result.toString();
    }

    /*
     * Joins every line that does NOT contain any of `exclude`
     * (case-insensitive substring match).
     */
    private String linesExcluding(String text, String[] exclude) {

        StringBuilder result = new StringBuilder();

        for (String line : text.split("\\r?\\n")) {

            String lower = line.toLowerCase(Locale.ROOT);

            boolean hasExcluded = false;
            for (String word : exclude) {
                if (lower.contains(word)) {
                    hasExcluded = true;
                    break;
                }
            }

            if (!hasExcluded) {
                result.append(line).append('\n');
            }
        }

        return result.toString();
    }

    private LocalDate findDayMonthYear(String text) {

        Matcher dayMonthYear = DAY_MONTH_YEAR.matcher(text);

        while (dayMonthYear.find()) {

            try {

                return LocalDate.of(
                        Integer.parseInt(dayMonthYear.group(3)),
                        Integer.parseInt(dayMonthYear.group(2)),
                        Integer.parseInt(dayMonthYear.group(1))
                );

            } catch (DateTimeException ignored) {
                // Continue searching for another valid date.
            }
        }

        return null;
    }

    private LocalDate findMonthYearOrMonthName(String text) {

        /*
         * MM/YYYY.
         */
        Matcher monthYear = MONTH_YEAR.matcher(text);

        while (monthYear.find()) {

            int month = Integer.parseInt(monthYear.group(1));
            int year = Integer.parseInt(monthYear.group(2));

            return YearMonth.of(year, month).atEndOfMonth();
        }

        /*
         * Then YYYY/MM or YYYY-MM.
         */
        Matcher yearMonth = YEAR_MONTH.matcher(text);

        while (yearMonth.find()) {

            int year = Integer.parseInt(yearMonth.group(1));
            int month = Integer.parseInt(yearMonth.group(2));

            return YearMonth.of(year, month).atEndOfMonth();
        }

        /*
         * Finally:
         * Jun 2028
         * June 2028
         */
        Matcher monthName = MONTH_NAME_YEAR.matcher(text);

        while (monthName.find()) {

            int month = parseMonthAbbreviation(
                    monthName.group(1)
            );

            int year = Integer.parseInt(
                    monthName.group(2)
            );

            if (month > 0) {
                return YearMonth
                        .of(year, month)
                        .atEndOfMonth();
            }
        }

        return null;
    }

    private LocalDate findDateWithShortYear(String text) {

        Matcher dayMonthYear = DAY_MONTH_YEAR_SHORT.matcher(text);

        while (dayMonthYear.find()) {

            try {

                return LocalDate.of(
                        2000 + Integer.parseInt(dayMonthYear.group(3)),
                        Integer.parseInt(dayMonthYear.group(2)),
                        Integer.parseInt(dayMonthYear.group(1))
                );

            } catch (DateTimeException ignored) {
                // Continue searching for another valid date.
            }
        }

        Matcher monthYear = MONTH_YEAR_SHORT.matcher(text);

        while (monthYear.find()) {

            int month = Integer.parseInt(monthYear.group(1));
            int year = 2000 + Integer.parseInt(monthYear.group(2));

            return YearMonth.of(year, month).atEndOfMonth();
        }

        return null;
    }

    /*
     * Folds OCR letter/digit look-alikes back into digits so a date
     * pattern can still match. Kept narrow (only the letters that are
     * visually near-identical to a digit in most fonts) to avoid
     * corrupting unrelated text.
     */
    private String normalizeOcrDigits(String text) {

        return text
                .replace('O', '0')
                .replace('o', '0')
                .replace('I', '1')
                .replace('l', '1')
                .replace('|', '1');
    }

    private int parseMonthAbbreviation(String abbreviation) {

        String lower =
                abbreviation.toLowerCase(Locale.ROOT);

        switch (lower.substring(0, 3)) {

            case "jan":
                return 1;

            case "feb":
                return 2;

            case "mar":
                return 3;

            case "apr":
                return 4;

            case "may":
                return 5;

            case "jun":
                return 6;

            case "jul":
                return 7;

            case "aug":
                return 8;

            case "sep":
                return 9;

            case "oct":
                return 10;

            case "nov":
                return 11;

            case "dec":
                return 12;

            default:
                return -1;
        }
    }
}