package com.projetmics.enrollmentservice.services;

import com.projetmics.enrollmentservice.clients.*;
import com.projetmics.enrollmentservice.dtos.EnrollmentResponseDTO;
import com.projetmics.enrollmentservice.entities.Enrollment;
import com.projetmics.enrollmentservice.repositories.EnrollmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class EnrollmentService {

    @Autowired private EnrollmentRepository enrollmentRepository;
    @Autowired private WebClient.Builder webClientBuilder;

    // --- CRÉER UNE INSCRIPTION ---
    public String saveEnrollment(Long studentId, Long courseId) {

        StudentDTO student = webClientBuilder.build().get()
                .uri("http://STUDENT-SERVICE/api/students/" + studentId)
                .retrieve().bodyToMono(StudentDTO.class).block();


        CourseDTO course = webClientBuilder.build().get()
                .uri("http://COURSE-SERVICE/api/courses/" + courseId)
                .retrieve().bodyToMono(CourseDTO.class).block();

        if (student == null || course == null) return "Étudiant ou Cours introuvable";


        if (enrollmentRepository.countByCourseId(courseId) >= 3) {
            return "Désolé, ce cours a déjà atteint la limite de 3 étudiants.";
        }



        Enrollment enrollment = new Enrollment();
        enrollment.setStudentId(studentId);
        enrollment.setCourseId(courseId);
        enrollment.setEnrollmentDate(LocalDateTime.now());
        enrollmentRepository.save(enrollment);
        return "Inscription réussie au cours : " + course.getTitle();
    }


    public String cancelEnrollment(Long enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Inscription introuvable"));

        if (enrollment.getEnrollmentDate().isBefore(LocalDateTime.now().minusHours(24))) {
            return "Impossible : Le délai d'annulation de 24 heures est dépassé.";
        }

        enrollmentRepository.delete(enrollment);
        return "L'inscription a été annulée avec succès.";
    }


    public List<EnrollmentResponseDTO> getStudentDashboard(Long studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);

        return enrollments.stream().map(enroll -> {
            StudentDTO s = webClientBuilder.build().get().uri("http://STUDENT-SERVICE/api/students/"+studentId).retrieve().bodyToMono(StudentDTO.class).block();
            CourseDTO c = webClientBuilder.build().get().uri("http://COURSE-SERVICE/api/courses/"+enroll.getCourseId()).retrieve().bodyToMono(CourseDTO.class).block();

            EnrollmentResponseDTO dto = new EnrollmentResponseDTO();
            dto.setEnrollmentId(enroll.getId());
            dto.setStudentCnie(s != null ? s.getCnie() : "Inconnu");
            dto.setCourseName(c != null ? c.getTitle() : "Cours inconnu");
            dto.setDate(enroll.getEnrollmentDate().toString());

            dto.setDeletable(enroll.getEnrollmentDate().isAfter(LocalDateTime.now().minusHours(24)));

            return dto;
        }).collect(Collectors.toList());
    }


    public Map<Long, Long> getEnrollmentCounts() {
        return enrollmentRepository.findAll().stream()
                .collect(Collectors.groupingBy(Enrollment::getCourseId, Collectors.counting()));
    }
}