import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { cekAkses } from '@/lib/auth';
import { akunAktif } from '@/lib/peminjaman';

// POST /api/loans/12/perpanjangan/batal
// Jatuh tempo tidak berubah, jadi kalau sudah lewat, denda langsung berlaku.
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
            `UPDATE loans
             SET status_perpanjangan = 'Tidak Ada',
                 tanggal_pengajuan_perpanjangan = NULL,
                 alasan_perpanjangan = NULL
             WHERE id = $1 AND user_id = $2
               AND status = 'Sedang Dipinjam'
               AND status_perpanjangan = 'Diajukan'`,
            [id, sesi.id]
        );
        if (hasil.rowCount === 0) {
            return NextResponse.json({ pesan: 'Pengajuan perpanjangan sudah diproses dan tidak bisa dibatalkan' }, { status: 409 });
        }

        return NextResponse.json({ pesan: 'Pengajuan perpanjangan dibatalkan' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ pesan: 'Terjadi kesalahan pada server' }, { status: 500 });
    }
}
