import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { cekAkses } from '@/lib/auth';
import { akunAktif } from '@/lib/peminjaman';

// POST /api/loans/12/batal
// Menghapus pengajuan pinjam yang belum diproses pegawai. Stok belum berkurang, jadi aman dihapus.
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
            `DELETE FROM loans
             WHERE id = $1 AND user_id = $2 AND status = 'Menunggu Konfirmasi'`,
            [id, sesi.id]
        );
        if (hasil.rowCount === 0) {
            return NextResponse.json({ pesan: 'Pengajuan tidak bisa dibatalkan karena sudah diproses' }, { status: 409 });
        }

        return NextResponse.json({ pesan: 'Pengajuan pinjam dibatalkan' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ pesan: 'Terjadi kesalahan pada server' }, { status: 500 });
    }
}
