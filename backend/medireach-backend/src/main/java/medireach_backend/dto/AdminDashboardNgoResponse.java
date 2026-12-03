package medireach_backend.dto;

public class AdminDashboardNgoResponse {

    private Long id;
    private String name;
    private String email;
    private String location;
    private String status;

    public AdminDashboardNgoResponse() {
    }

    public AdminDashboardNgoResponse(
            Long id,
            String name,
            String email,
            String location,
            String status) {

        this.id = id;
        this.name = name;
        this.email = email;
        this.location = location;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getLocation() {
        return location;
    }

    public String getStatus() {
        return status;
    }
}
