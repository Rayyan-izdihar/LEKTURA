'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Pencil, Trash2 } from 'lucide-react';
import Bintang from '@/components/Bintang';
import Dialog from '@/components/Dialog';
import { kirimAksi } from '@/lib/aksi';
import { kelasTombol, kelasTombolKecil } from '@/lib/gaya';

// Tombol di baris riwayat. Ulasan lengkap beserta edit dan hapus ada di dalam jendela.
export default function KutipanUlasan({ pinjaman, onUbah }) {
    const [terbuka, setTerbuka] = useState(false);
    const [konfirmasi, setKonfirmasi] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    function tutup() {
        setTerbuka(false);
        setKonfirmasi(false);
        setError('');
    }

    async function hapus() {
        setLoading(true);
        const res = await kirimAksi(`/api/reviews/${pinjaman.id}/hapus`);
        setLoading(false);

        if (!res.ok) {
            setError(res.pesan);
            return;
        }

        tutup();
        onUbah();
    }

    return (
        <>
            <button type="button" onClick={() => setTerbuka(true)} className={`${kelasTombolKecil.garis} w-full`}>
                Ulasanku
            </button>

            <Dialog buka={terbuka} onTutup={tutup} judul={konfirmasi ? 'Hapus ulasan?' : 'Ulasanku'}>
                <p className="text-sm text-tinta-lembut">{pinjaman.judul}</p>

                <div className="mt-3 rounded-2xl rounded-tl-sm border border-dashed border-garis bg-krem px-4 py-4">
                    <Bintang nilai={pinjaman.rating} ukuran={18} />
                    <p className="mt-2 break-words font-judul text-lg italic">
                        {pinjaman.ulasan ? `“${pinjaman.ulasan}”` : 'Hanya rating, tanpa catatan.'}
                    </p>
                </div>

                {konfirmasi && <p className="mt-3 text-sm text-tinta-lembut">Kamu masih bisa menulis ulasan baru.</p>}
                {error && (
                    <p role="alert" className="mt-3 text-sm text-koral-tua">
                        {error}
                    </p>
                )}

                <div className="mt-4 flex justify-end gap-2">
                    {konfirmasi ? (
                        <>
                            <button type="button" onClick={() => setKonfirmasi(false)} className={kelasTombol.garis}>
                                Batal
                            </button>
                            <button type="button" onClick={hapus} disabled={loading} className={kelasTombol.koral}>
                                {loading ? 'Menghapus...' : 'Ya, hapus'}
                            </button>
                        </>
                    ) : (
                        <>
                            <button type="button" onClick={() => setKonfirmasi(true)} className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-koral/40 px-4 text-xs font-medium text-koral-tua transition-colors hover:bg-koral/10">
                                <Trash2 size={15} aria-hidden="true" /> Hapus
                            </button>
                            <Link href={`/dashboard/mahasiswa/ulasan/${pinjaman.id}`} className={kelasTombol.gelap}>
                                <Pencil size={15} aria-hidden="true" /> Edit
                            </Link>
                        </>
                    )}
                </div>
            </Dialog>
        </>
    );
}