
def valid_contact(**overrides):
    data = {
        "firstName": "Ali",
        "lastName": "Ahmadi",
        "phoneNumber": "09123456789",
        "email": "ali@example.com",
        "address": "Tehran",
        "description": "Test contact"
    }
    data.update(overrides)
    return data


# 1. ثبت موفق مخاطب
def test_create_contact_success(client):
    response = client.post("/api/contacts", json=valid_contact())

    assert response.status_code == 201
    assert response.json()["firstName"] == "Ali"
    assert response.json()["phoneNumber"] == "09123456789"


# 2. ثبت مخاطب بدون ایمیل
def test_create_contact_without_email(client):
    response = client.post(
        "/api/contacts",
        json=valid_contact(email="")
    )

    assert response.status_code == 201
    assert response.json()["email"] is None


# 3. ثبت مخاطب بدون نام
def test_create_contact_without_first_name(client):
    response = client.post(
        "/api/contacts",
        json=valid_contact(firstName="")
    )

    assert response.status_code == 400


# 4. ثبت مخاطب بدون نام خانوادگی
def test_create_contact_without_last_name(client):
    response = client.post(
        "/api/contacts",
        json=valid_contact(lastName=" ")
    )

    assert response.status_code == 400


# 5. ثبت مخاطب بدون شماره تلفن
def test_create_contact_without_phone(client):
    data = valid_contact()
    del data["phoneNumber"]

    response = client.post("/api/contacts", json=data)

    assert response.status_code == 400


# 6. ثبت مخاطب با شماره تلفن نامعتبر
def test_create_contact_invalid_phone(client):
    response = client.post(
        "/api/contacts",
        json=valid_contact(phoneNumber="12345")
    )

    assert response.status_code == 400


# 7. ثبت مخاطب با حروف در شماره تلفن
def test_create_contact_phone_with_letters(client):
    response = client.post(
        "/api/contacts",
        json=valid_contact(phoneNumber="09123abc789")
    )

    assert response.status_code == 400


# 8. ثبت مخاطب با ایمیل نامعتبر
def test_create_contact_invalid_email(client):
    response = client.post(
        "/api/contacts",
        json=valid_contact(email="invalid-email")
    )

    assert response.status_code == 400


# 9. جلوگیری از ثبت شماره تلفن تکراری
def test_create_contact_duplicate_phone(client):
    client.post("/api/contacts", json=valid_contact())

    response = client.post(
        "/api/contacts",
        json=valid_contact(firstName="Sara")
    )

    assert response.status_code == 409


# 10. ثبت مخاطب بدون آدرس و توضیحات
def test_create_contact_without_optional_fields(client):
    data = valid_contact()
    del data["address"]
    del data["description"]

    response = client.post("/api/contacts", json=data)

    assert response.status_code == 201


# 11. ویرایش موفق مخاطب
def test_update_contact_success(client):
    created = client.post("/api/contacts", json=valid_contact())
    contact_id = created.json()["contactId"]

    response = client.put(
        f"/api/contacts/{contact_id}",
        json=valid_contact(
            firstName="Reza",
            lastName="Karimi",
            phoneNumber="09123456780"
        )
    )

    assert response.status_code == 200
    assert response.json()["firstName"] == "Reza"
    assert response.json()["lastName"] == "Karimi"


# 12. ویرایش مخاطب ناموجود
def test_update_contact_not_found(client):
    response = client.put(
        "/api/contacts/999",
        json=valid_contact()
    )

    assert response.status_code == 404


# 13. ویرایش با شماره تلفن نامعتبر
def test_update_contact_invalid_phone(client):
    created = client.post("/api/contacts", json=valid_contact())
    contact_id = created.json()["contactId"]

    response = client.put(
        f"/api/contacts/{contact_id}",
        json=valid_contact(phoneNumber="12345")
    )

    assert response.status_code == 400


# 14. جلوگیری از شماره تکراری هنگام ویرایش
def test_update_contact_duplicate_phone(client):
    client.post("/api/contacts", json=valid_contact())

    second = client.post(
        "/api/contacts",
        json=valid_contact(
            firstName="Sara",
            phoneNumber="09123456780"
        )
    )

    second_id = second.json()["contactId"]

    response = client.put(
        f"/api/contacts/{second_id}",
        json=valid_contact()
    )

    assert response.status_code == 409


# 15. اطمینان از عدم تغییر مخاطب دیگر
def test_update_contact_does_not_change_other_contacts(client):
    first = client.post("/api/contacts", json=valid_contact())

    second = client.post(
        "/api/contacts",
        json=valid_contact(
            firstName="Sara",
            phoneNumber="09123456780"
        )
    )

    first_id = first.json()["contactId"]
    second_id = second.json()["contactId"]

    client.put(
        f"/api/contacts/{first_id}",
        json=valid_contact(
            firstName="Reza",
            phoneNumber="09123456781"
        )
    )

    response = client.get(f"/api/contacts/{second_id}")

    assert response.status_code == 200
    assert response.json()["firstName"] == "Sara"
    assert response.json()["phoneNumber"] == "09123456780"


# 16. دریافت لیست مخاطبین
def test_get_contacts(client):
    client.post("/api/contacts", json=valid_contact())

    response = client.get("/api/contacts")

    assert response.status_code == 200
    assert len(response.json()) == 1


# 17. دریافت مخاطب بر اساس شناسه
def test_get_contact_by_id(client):
    created = client.post("/api/contacts", json=valid_contact())
    contact_id = created.json()["contactId"]

    response = client.get(f"/api/contacts/{contact_id}")

    assert response.status_code == 200
    assert response.json()["contactId"] == contact_id


# 18. جست‌وجوی مخاطب
def test_search_contacts(client):
    client.post("/api/contacts", json=valid_contact())

    response = client.get("/api/contacts/search?q=Ali")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["firstName"] == "Ali"


# 19. حذف موفق مخاطب
def test_delete_contact(client):
    created = client.post("/api/contacts", json=valid_contact())
    contact_id = created.json()["contactId"]

    response = client.delete(f"/api/contacts/{contact_id}")

    assert response.status_code == 204

    check = client.get(f"/api/contacts/{contact_id}")
    assert check.status_code == 404


# 20. حذف مخاطب ناموجود
def test_delete_contact_not_found(client):
    response = client.delete("/api/contacts/999")

    assert response.status_code == 404
