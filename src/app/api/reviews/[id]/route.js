import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { cekAkses } from '@/lib/auth';
import { akunAktif } from '@/lib/peminjaman';

// POST /api/reviews/12 (angka = nomor transaksi)
// Body JSON: { "rating": 4, "ulasan": "..." }
export async function POST(request, { params }) {
    try {
        const { sesi, error } = await cekAkses(['mahasiswa']);
        if (error) return error;

        const { id } = await params;
        if (!Number.isInteger(Number(id))) {
            return NextResponse.json({ pesan: 'Data tidak ditemukan' }, { status: 404 });
        }

        if (!(await akunAktif(sesi.id))) {
            return NextResponse.json({ pesan: 'Akun kamu dinonaktifkan' }, { status: 403 });
        }

        const body = await request.json().catch(() => null);
        const rating = Number(body?.rating);
        const ulasan = (body?.ulasan ?? '').toString().trim().slice(0, 500) || null;

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return NextResponse.json({ pesan: 'Rating harus antara 1 sampai 5' }, { status: 400 });
        }

        const hasil = await query(
            `UPDATE reviews r
             SET rating = $3, ulasan = $4
             FROM loans l
             WHERE r.loan_id = $1 AND l.id = r.loan_id AND l.user_id = $2`,
            [id, sesi.id, rating, ulasan]
        );
        if (hasil.rowCount === 0) {
            return NextResponse.json({ pesan: 'Ulasan tidak ditemukan' }, { status: 404 });
        }

        return NextResponse.json({ pesan: 'Ulasan diperbarui' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ pesan: 'Terjadi kesalahan pada server' }, { status: 500 });
    }
}
