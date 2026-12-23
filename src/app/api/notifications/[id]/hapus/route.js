import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { cekAkses } from '@/lib/auth';

// POST /api/notifications/5/hapus
// Notifikasi hanya disembunyikan (lihat kolom dihapus di skema).
export async function POST(request, { params }) {
    try {
        const { sesi, error } = await cekAkses(['mahasiswa']);
        if (error) return error;

        const { id } = await params;
        if (!Number.isInteger(Number(id))) {
            return NextResponse.json({ pesan: 'Data tidak ditemukan' }, { status: 404 });
        }

        const hasil = await query(
            `UPDATE notifications SET dihapus = TRUE, dibaca = TRUE WHERE id = $1 AND user_id = $2`,
            [id, sesi.id]
        );
        if (hasil.rowCount === 0) {
            return NextResponse.json({ pesan: 'Notifikasi tidak ditemukan' }, { status: 404 });
        }

        return NextResponse.json({ pesan: 'Notifikasi dihapus' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ pesan: 'Terjadi kesalahan pada server' }, { status: 500 });
    }
}
