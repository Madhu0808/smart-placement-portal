package com.hackathon.placement_portal.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class PlacementDrive {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String driveName;
    private String companyName;
    private String driveDate;
    private double minCgpa;
    private String eligibleBranches;
    private String status; // "UPCOMING", "ONGOING", "COMPLETED"
}