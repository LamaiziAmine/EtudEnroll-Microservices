package com.projetmics.enrollmentservice.controllers;

import com.projetmics.enrollmentservice.dtos.EnrollmentResponseDTO;
import com.projetmics.enrollmentservice.services.EnrollmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    @Autowired private EnrollmentService enrollmentService;

    @PostMapping("/{studentId}/{courseId}")
    public String enroll(@PathVariable Long studentId, @PathVariable Long courseId) {
        return enrollmentService.saveEnrollment(studentId, courseId);
    }

    @GetMapping("/dashboard/{studentId}")
    public List<EnrollmentResponseDTO> getDashboard(@PathVariable Long studentId) {
        return enrollmentService.getStudentDashboard(studentId);
    }

    @DeleteMapping("/cancel/{id}")
    public String cancel(@PathVariable Long id) {
        return enrollmentService.cancelEnrollment(id);
    }

    @GetMapping("/counts")
    public Map<Long, Long> getCounts() {
        return enrollmentService.getEnrollmentCounts();
    }
}