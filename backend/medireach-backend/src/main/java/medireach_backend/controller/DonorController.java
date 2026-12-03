package medireach_backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/donor")
public class DonorController {

    @GetMapping("/test")
    public String donorTest() {
        return "Donor access successful!";
    }
}