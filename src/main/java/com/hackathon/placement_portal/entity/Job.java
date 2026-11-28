package com.hackathon.placement_portal.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long recruiterId;
    private String title;
    private String company;
    private String experience;
    @Column(length = 1000)
    private String description;

    private String allSkills;
    private String highlightedSkills;

    private String stipendOrSalary;
    private String location;
    private String jobType;
    private String postedDate;
    private String closingDate;
    private int openings;

    // Admin eligibility & moderation
    private double minCgpa;
    private String allowedBranches;
    private int maxBacklogs;
    private String approvalStatus; // "PENDING", "APPROVED", "REJECTED", "CLOSED"
}