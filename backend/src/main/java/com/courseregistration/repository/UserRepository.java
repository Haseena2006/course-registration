package com.courseregistration.repository;

import com.courseregistration.model.User;
import com.courseregistration.model.Role;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
    long countByRole(Role role);
    java.util.List<User> findByRoleOrderByCreatedAtDesc(Role role, Pageable pageable);
}
