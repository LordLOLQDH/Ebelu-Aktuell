alter table public.ebelu_jakob_questions
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists allow_publication boolean not null default false,
  add column if not exists publish_anonymously boolean not null default true;

alter table public.ebelu_jakob_questions
  add constraint ebelu_jakob_contact_email_length
    check (contact_email is null or char_length(contact_email) <= 254),
  add constraint ebelu_jakob_contact_phone_length
    check (contact_phone is null or char_length(contact_phone) <= 40),
  add constraint ebelu_jakob_publication_anonymity_requires_consent
    check (publish_anonymously = true or allow_publication = true);
