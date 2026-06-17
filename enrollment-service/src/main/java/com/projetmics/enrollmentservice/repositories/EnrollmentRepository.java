package com.projetmics.enrollmentservice.repositories;

import com.projetmics.enrollmentservice.entities.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    long countByCourseId(Long courseId);
    List<Enrollment> findByStudentId(Long studentId);
}