package com.hackathon.placement_portal.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.hackathon.placement_portal.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserIdInOrderByIdDesc(List<Long> userIds);
}