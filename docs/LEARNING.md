# Learning and Exam Readiness Direction

## Purpose and status

Intelligent learning is planned for MVP 2 and later. This document records the conceptual pipeline, not an implementation or promise of model behavior.

## Intended flow

```text
Course → Materials → Processing → Structured Knowledge
 → Question Generation → Validation → Practice
 → Assessment → Mastery → Exam Readiness
```

Potential sources include lecturer materials, course outlines, lecture notes, assignments, tests, past questions, approved institutional materials, student notes, and permitted external materials. Students should not need to re-upload material that the institution or lecturer has already made available through the platform.

## Question quality

Potential metadata includes course, topic, subtopic, learning objective, difficulty, cognitive level, question type, expected skill, answer, explanation, misconception, source, and quality score.

The conceptual quality pipeline is:

```text
Generator → Critic → Validator → Curriculum Alignment
 → Difficulty Check → Final Question
```

Generated content must be evaluated and grounded in relevant materials. AI output is assistance, not automatic authority.

## Exam readiness

```text
Diagnostic → Topic Performance → Weakness Detection
 → Targeted Practice → Reassessment → Readiness Estimate
```

Readiness should communicate uncertainty and evidence. The product must not claim to predict exact examination questions.

## Open design work

Future decisions include material permissions and provenance, extraction and indexing, provider/model policy, evaluation, academic integrity, explainability, cost controls, privacy, human review, and the boundary between institutional and student-owned materials.

## Out of scope now

No AI provider, model, ingestion pipeline, vector store, question generator, assessment engine, or learning UI will be implemented in this phase.

