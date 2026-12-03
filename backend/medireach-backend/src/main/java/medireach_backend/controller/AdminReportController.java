package medireach_backend.controller;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import medireach_backend.entity.Donation;
import medireach_backend.entity.User;
import medireach_backend.repository.DonationRepository;
import medireach_backend.repository.UserRepository;

@RestController
@RequestMapping("/api/admin")
public class AdminReportController {

    // A donation counts as matched once an NGO has accepted it
    private static final Set<String> MATCHED =
            Set.of("ACCEPTED", "COLLECTED", "DISTRIBUTED");

    private final DonationRepository donationRepository;
    private final UserRepository userRepository;

    public AdminReportController(
            DonationRepository donationRepository,
            UserRepository userRepository) {

        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/reports")
    public ResponseEntity<?> getReport(
            @RequestParam(defaultValue = "30") int days,
            Authentication authentication) {

        User admin = authentication == null
                ? null
                : userRepository.findByEmail(authentication.getName());

        if (admin == null
                || !"ADMIN".equalsIgnoreCase(admin.getRole())
                || "INACTIVE".equalsIgnoreCase(admin.getStatus())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "You do not have admin access."));
        }

        if (days != 7 && days != 30 && days != 90) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Period must be 7, 30 or 90 days"));
        }

        LocalDate firstDay = LocalDate.now().minusDays(days - 1L);
        LocalDateTime from = firstDay.atStartOfDay();
        LocalDateTime to = LocalDate.now().plusDays(1).atStartOfDay();

        List<Donation> all = donationRepository.findAll();
        List<Donation> current = createdBetween(all, from, to);
        int previous = createdBetween(all, from.minusDays(days), from).size();

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("submitted", current.size());
        report.put("previousSubmitted", previous);
        report.put("matched", countMatched(current));
        report.put("rejected", current.stream()
                .filter(d -> "REJECTED".equals(d.getStatus()))
                .count());

        // null when nothing has been distributed yet
        var average = current.stream()
                .filter(d -> d.getAcceptedAt() != null
                        && d.getDistributedAt() != null)
                .mapToLong(d -> Duration
                        .between(d.getAcceptedAt(), d.getDistributedAt())
                        .toMinutes())
                .average();
        report.put("averageHoursToDistribution",
                average.isPresent() ? average.getAsDouble() / 60 : null);

        report.put("timeline", timeline(current, firstDay, days));
        report.put("categories", categories(current));

        return ResponseEntity.ok(report);
    }

    private List<Donation> createdBetween(
            List<Donation> donations,
            LocalDateTime from,
            LocalDateTime to) {

        return donations.stream()
                .filter(d -> d.getCreatedAt() != null
                        && !d.getCreatedAt().isBefore(from)
                        && d.getCreatedAt().isBefore(to))
                .toList();
    }

    private long countMatched(List<Donation> donations) {

        return donations.stream()
                .filter(d -> d.getStatus() != null
                        && MATCHED.contains(d.getStatus()))
                .count();
    }

    // 7 days: one bar per day. 30 days: 5 bars. 90 days: 6 bars.
    private List<Map<String, Object>> timeline(
            List<Donation> donations,
            LocalDate firstDay,
            int days) {

        int size = days == 7 ? 1 : days == 30 ? 6 : 15;
        DateTimeFormatter format =
                DateTimeFormatter.ofPattern("d MMM", Locale.ENGLISH);
        List<Map<String, Object>> buckets = new ArrayList<>();

        for (int start = 0; start < days; start += size) {

            LocalDate begin = firstDay.plusDays(start);
            LocalDate end = begin.plusDays(size);

            List<Donation> inBucket = createdBetween(
                    donations, begin.atStartOfDay(), end.atStartOfDay());

            String label = size == 1
                    ? begin.format(format)
                    : begin.format(format) + " - "
                            + end.minusDays(1).format(format);

            buckets.add(Map.of(
                    "label", label,
                    "donations", inBucket.size(),
                    "matched", countMatched(inBucket)));
        }

        return buckets;
    }

    // Top 4 categories, everything else is grouped as "Other"
    private List<Map<String, Object>> categories(List<Donation> donations) {

        Map<String, Long> counts = donations.stream()
                .collect(Collectors.groupingBy(
                        d -> d.getCategory() == null || d.getCategory().isBlank()
                                ? "Other"
                                : d.getCategory().trim(),
                        Collectors.counting()));

        long other = counts.getOrDefault("Other", 0L);
        counts.remove("Other");

        List<Map.Entry<String, Long>> sorted = counts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed()
                        .thenComparing(Map.Entry.comparingByKey()))
                .toList();

        List<Map<String, Object>> result = new ArrayList<>();

        for (int i = 0; i < sorted.size(); i++) {
            if (i < 4) {
                result.add(Map.of(
                        "name", sorted.get(i).getKey(),
                        "count", sorted.get(i).getValue()));
            } else {
                other += sorted.get(i).getValue();
            }
        }

        if (other > 0) {
            result.add(Map.of("name", "Other", "count", other));
        }

        return result;
    }
}
