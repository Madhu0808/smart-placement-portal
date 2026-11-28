package com.hackathon.placement_portal.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId; // Target student ID, or 0 for global Admin announcement
    private String message;
    private String timestamp;
}