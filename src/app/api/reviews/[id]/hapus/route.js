import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { cekAkses } from '@/lib/auth';
import { akunAktif } from '@/lib/peminjaman';

// POST /api/reviews/12/hapus (angka = nomor transaksi, satu transaksi hanya punya satu ulasan)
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

        const hasil = await query(
            `DELETE FROM reviews r
             USING loans l
             WHERE r.loan_id = $1 AND l.id = r.loan_id AND l.user_id = $2`,
            [id, sesi.id]
        );
        if (hasil.rowCount === 0) {
            return NextResponse.json({ pesan: 'Ulasan tidak ditemukan' }, { status: 404 });
        }

        return NextResponse.json({ pesan: 'Ulasan dihapus' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ pesan: 'Terjadi kesalahan pada server' }, { status: 500 });
    }
}
