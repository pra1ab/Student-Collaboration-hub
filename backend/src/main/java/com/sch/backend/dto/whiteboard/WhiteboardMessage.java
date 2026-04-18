package com.sch.backend.dto.whiteboard;

import lombok.Data;

@Data
public class WhiteboardMessage {
    /** content | clear | permission */
    private String type;
    /** Full JSON content (for type=content). */
    private String content;
    /** For type=permission. */
    private Boolean allowStudentEdit;
}
