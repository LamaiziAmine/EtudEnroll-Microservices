package com.projetmics.enrollmentservice.dtos;
import lombok.Data;

@Data
public class EnrollmentResponseDTO {
    private Long enrollmentId;
    private String studentCnie;
    private String courseName;
    private String date;
    private boolean deletable;
}