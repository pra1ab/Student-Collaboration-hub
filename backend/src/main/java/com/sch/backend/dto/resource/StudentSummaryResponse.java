package com.sch.backend.dto.resource;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentSummaryResponse {

    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
}
