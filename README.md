# Put 13 Apostles online (free, from your laptop's browser)
1. Unzip this folder.
2. supabase.com: New project. Open SQL Editor, paste all of schema.sql, Run.
3. Project Settings > API: copy the URL and anon key into config.js (edit with Notepad). Set your email and social links.
4. Video: download a free clip from pexels.com or mixkit.co (check its licence). Name it hero.mp4 (under 10 MB) and a still picture hero.jpg.
5. github.com: New repository > "uploading an existing file". Drag in all the files (not the zip) and commit.
6. vercel.com: sign in with GitHub > Add New > Project > import > Deploy. Copy your link.
7. Supabase > Authentication > URL Configuration: set Site URL to that link.
8. Register on your site, then run in SQL Editor:
   update profiles set approved=true, is_admin=true where id=(select id from auth.users where email='YOUR EMAIL');

Notes: Supabase's built-in email sender is very limited. For group registration, add your own SMTP or turn off "Confirm email" (admin approval still applies).
Files in storage can be opened by anyone who has the exact link, even before approval.
Free projects pause when inactive, so open the site before your presentation.
