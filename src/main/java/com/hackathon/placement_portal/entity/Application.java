package com.hackathon.placement_portal.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;
    private Long jobId;
    private Long recruiterId;

    private String studentName;
    private String studentEmail;
    private String resumeUrl;
    private String jobTitle;
    private String company;

    private int matchScore;
    private String status; // "APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED", "REJECTED", "WITHDRAWN"
    private String rejectionReason;
    private String recruiterMessage;
}