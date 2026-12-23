import { query } from '@/lib/db';

export async function buatPengingatJatuhTempo(userId) {
    await query(
        `INSERT INTO notifications (user_id, loan_id, tipe, pesan, dibuat_pada)
         SELECT l.user_id, l.id, 'jatuh_tempo',
                'Buku "' || b.judul || '" jatuh tempo besok. Segera kembalikan atau ajukan perpanjangan.',
                (l.tanggal_jatuh_tempo - 1)::timestamp
         FROM loans l
         JOIN books b ON b.id = l.book_id
         WHERE l.user_id = $1
           AND l.status = 'Sedang Dipinjam'
           AND l.tanggal_jatuh_tempo = CURRENT_DATE + 1
         ON CONFLICT (loan_id, tipe) DO NOTHING`,
        [userId]
    );

    await query(
        `INSERT INTO notifications (user_id, loan_id, tipe, pesan, dibuat_pada)
         SELECT l.user_id, l.id, 'jatuh_tempo',
                'Buku "' || b.judul || '" jatuh tempo hari ini. Segera kembalikan agar tidak terkena denda.',
                l.tanggal_jatuh_tempo::timestamp
         FROM loans l
         JOIN books b ON b.id = l.book_id
         WHERE l.user_id = $1
           AND l.status = 'Sedang Dipinjam'
           AND l.tanggal_jatuh_tempo = CURRENT_DATE
         ON CONFLICT (loan_id, tipe) DO UPDATE
         SET pesan = EXCLUDED.pesan,
             dibaca = FALSE,
             dihapus = FALSE,
             dibuat_pada = EXCLUDED.dibuat_pada
         WHERE notifications.pesan <> EXCLUDED.pesan`,
        [userId]
    );

    //pergantian dari jatuh_tempo ke denda_baru
    await query(
        `INSERT INTO notifications (user_id, loan_id, tipe, pesan, dibuat_pada)
         SELECT l.user_id, l.id, 'denda_baru',
                'Buku "' || b.judul || '" telah melewati tanggal jatuh tempo. '
                || 'Denda akan terus bertambah selama buku belum dikembalikan.',
                (l.tanggal_jatuh_tempo + 1)::timestamp
         FROM loans l
         JOIN books b ON b.id = l.book_id
         WHERE l.user_id = $1
           AND l.status = 'Sedang Dipinjam'
           AND CURRENT_DATE > l.tanggal_jatuh_tempo
         ON CONFLICT (loan_id, tipe) DO NOTHING`,
        [userId]
    );

    await query(
        `DELETE FROM notifications n
         USING loans l
         WHERE n.loan_id = l.id
           AND n.tipe = 'jatuh_tempo'
           AND n.user_id = $1
           AND l.status = 'Sedang Dipinjam'
           AND CURRENT_DATE > l.tanggal_jatuh_tempo`,
        [userId]
    );
}