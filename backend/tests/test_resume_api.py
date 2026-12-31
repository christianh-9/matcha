from fastapi.testclient import TestClient

from app.main import MAX_RESUME_BYTES, app

client = TestClient(app)


def make_pdf(text: str) -> bytes:
    content = f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET".encode()
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R"
        b" /Resources << /Font << /F1 5 0 R >> >> >>",
        b"<< /Length %d >>\nstream\n%s\nendstream" % (len(content), content),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    pdf = b"%PDF-1.4\n"
    offsets = []
    for number, body in enumerate(objects, start=1):
        offsets.append(len(pdf))
        pdf += b"%d 0 obj\n%s\nendobj\n" % (number, body)
    xref = len(pdf)
    pdf += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1)
    pdf += b"".join(b"%010d 00000 n \n" % offset for offset in offsets)
    pdf += b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (
        len(objects) + 1,
        xref,
    )
    return pdf


def upload(data: bytes, content_type: str = "application/pdf"):
    return client.post("/resume/skills", files={"file": ("resume.pdf", data, content_type)})


def test_find_skills_in_a_resume():
    response = upload(make_pdf("Built APIs in Python and React with PostgreSQL"))

    assert response.status_code == 200
    assert response.json() == {"skills": ["PostgreSQL", "Python", "React"]}


def test_rejects_files_that_are_not_pdfs():
    assert upload(b"Python", content_type="text/plain").status_code == 422


def test_rejects_a_broken_pdf():
    response = upload(b"%PDF-1.4 not really")

    assert response.status_code == 422
    assert response.json() == {"detail": "Could not read that PDF"}


def test_rejects_resumes_over_the_size_limit():
    assert upload(b"0" * (MAX_RESUME_BYTES + 1)).status_code == 413
