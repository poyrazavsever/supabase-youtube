# Supabase YouTube Projesi

> 🎥 **Video:** [Backend Yazmadan Full-Stack Uygulama Nasıl Yapılır? (Supabase)](https://youtu.be/6H2-TRgBuKo)

Bu repo, YouTube videosunda anlattığım Supabase örneğinin kaynak kodlarını içerir. Projede `Next.js`, `React` ve `Supabase` kullanılarak basit bir görev uygulaması geliştirildi.

Uygulama içinde şu akışlar yer alır:

- E-posta ve şifre ile kayıt olma
- E-posta ve şifre ile giriş yapma
- Oturum kontrolü
- Supabase Database içine görev ekleme
- Supabase Storage içine görsel yükleme
- Eklenen görevleri listeleme
- Çıkış yapma

## Kullanılan Teknolojiler

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase

## Sayfalar

- `/register`: Yeni kullanıcı kaydı
- `/login`: Kullanıcı girişi
- `/dashboard`: Görev ekleme ve görevleri listeleme

## Kurulum

Projeyi yerel ortamda çalıştırmak için:

```bash
npm install
npm run dev
```

Ardından tarayıcıdan şu adresi açabilirsiniz:

```bash
http://localhost:3000
```

## Ortam Değişkenleri

Proje kök dizininde `.env.local` dosyası oluşturup şu değişkenleri ekleyin:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_ANON_KEY=your_supabase_anon_key
```

Bu bilgileri Supabase panelinde `Project Settings > API` bölümünden alabilirsiniz.

## Supabase Kurulumu

Bu projeyi sorunsuz çalıştırmak için Supabase tarafında `todos` tablosunu ve `todo-images` storage bucket'ını oluşturmanız gerekir.

### 1. `todos` tablosu

Supabase SQL Editor içinde şu sorguyu çalıştırabilirsiniz:

```sql
create table if not exists public.todos (
  id bigint generated always as identity primary key,
  task text not null,
  image_url text default '',
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.todos enable row level security;

create policy "Users can read own todos"
on public.todos
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert own todos"
on public.todos
for insert
to authenticated
with check (auth.uid() = user_id);
```

### 2. `todo-images` storage bucket

Storage bölümünde `todo-images` adında public bir bucket oluşturun.

İsterseniz bunu SQL ile de oluşturabilirsiniz:

```sql
insert into storage.buckets (id, name, public)
values ('todo-images', 'todo-images', true)
on conflict (id) do nothing;
```

Dosya yükleme ve görüntüleme için şu policy örnekleri kullanılabilir:

```sql
create policy "Public can view todo images"
on storage.objects
for select
to public
using (bucket_id = 'todo-images');

create policy "Authenticated users can upload todo images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'todo-images'
  and auth.uid()::text = (storage.foldername(name))[1]
);
```

## Proje Mantığı

Bu örnekte kullanıcı giriş yaptıktan sonra `/dashboard` sayfasına yönlendirilir. Dashboard üzerinde yeni bir görev eklenebilir, isteğe bağlı olarak görev için bir görsel yüklenebilir ve kayıtlar Supabase üzerinden listelenir.

Görev kayıtları `todos` tablosuna yazılır. Yüklenen görseller ise `todo-images` bucket'ında tutulur. Görsel yolu alındıktan sonra ilgili kayıtla birlikte veritabanına eklenir.

## Geliştirme Komutları

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Not

Bu repo eğitim amaçlı hazırlanmıştır. YouTube videosundaki anlatımı takip ederek projeyi kendi Supabase hesabınızla birkaç dakika içinde ayağa kaldırabilirsiniz.
