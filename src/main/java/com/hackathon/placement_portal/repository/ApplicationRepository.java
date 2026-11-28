package com.hackathon.placement_portal.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.hackathon.placement_portal.entity.Application;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByStudentId(Long studentId);
    List<Application> findByRecruiterId(Long recruiterId);
}