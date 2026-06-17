package com.projetmics.studentservice.controllers;

import com.projetmics.studentservice.entities.Student;
import com.projetmics.studentservice.repositories.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @GetMapping
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return studentRepository.findById(id).orElse(null);
    }

    @GetMapping("/login/{cnie}")
    public Student login(@PathVariable String cnie) {
        return studentRepository.findAll().stream()
                .filter(s -> s.getCnie().equalsIgnoreCase(cnie))
                .findFirst()
                .orElse(null);
    }

    @PostMapping
    public Student saveStudent(@RequestBody Student student) {
        return studentRepository.save(student);
    }
}