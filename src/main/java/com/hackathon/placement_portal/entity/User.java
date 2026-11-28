package com.hackathon.placement_portal.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Entity
@Table(name = "users")
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;
    private String role; // "STUDENT", "RECRUITER", or "ADMIN"

    // Student fields
    private String skills;
    private String preferredRole;
    private String preferredLocation;
    private String preferredJobType;
    private String resumeUrl;
    private double cgpa;
    private String branch;
    private int backlogs;

    // Recruiter fields
    private String companyName;
    private boolean verified;
}
