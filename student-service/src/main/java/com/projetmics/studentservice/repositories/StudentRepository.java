package com.projetmics.studentservice.repositories;

import com.projetmics.studentservice.entities.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {
    // On pourra ajouter des méthodes plus tard si besoin
}