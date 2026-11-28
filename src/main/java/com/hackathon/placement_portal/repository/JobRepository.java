package com.hackathon.placement_portal.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.hackathon.placement_portal.entity.Job;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByRecruiterId(Long recruiterId);
    List<Job> findByApprovalStatus(String approvalStatus);
}