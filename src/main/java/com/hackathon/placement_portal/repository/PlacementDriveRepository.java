package com.hackathon.placement_portal.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.hackathon.placement_portal.entity.PlacementDrive;

public interface PlacementDriveRepository extends JpaRepository<PlacementDrive, Long> {
}