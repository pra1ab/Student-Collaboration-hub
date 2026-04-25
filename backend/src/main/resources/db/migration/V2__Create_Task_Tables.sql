CREATE TABLE tasks (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    group_id BIGINT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    teacher_id BIGINT NOT NULL REFERENCES users(id),
    due_date TIMESTAMP,
    max_score INTEGER DEFAULT 100,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE task_submissions (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES users(id),
    content TEXT,
    file_url VARCHAR(1000),
    submitted_at TIMESTAMP NOT NULL DEFAULT NOW(),
    score INTEGER,
    feedback TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED',
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (task_id, student_id)
);

CREATE INDEX idx_tasks_group_id ON tasks(group_id);
CREATE INDEX idx_tasks_teacher_id ON tasks(teacher_id);
CREATE INDEX idx_task_submissions_task_id ON task_submissions(task_id);
CREATE INDEX idx_task_submissions_student_id ON task_submissions(student_id);
