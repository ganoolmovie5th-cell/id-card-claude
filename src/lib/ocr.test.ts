import { parseKTP } from './ocr';

const SAMPLE = `PROVINSI DKI JAKARTA
JAKARTA SELATAN
NIK : 3174012345678901
Nama : BUDI SANTOSO
Tempat/Tgl Lahir : JAKARTA, 17-08-1990
Jenis Kelamin : LAKI-LAKI Gol. Darah : O
Alamat : JL. MERDEKA NO. 5
RT/RW : 003/004
Kel/Desa : GUNUNG
Kecamatan : KEBAYORAN BARU
Agama : ISLAM
Status Perkawinan : BELUM KAWIN
Pekerjaan : KARYAWAN SWASTA
Kewarganegaraan : WNI
Berlaku Hingga : SEUMUR HIDUP`;

describe('parseKTP', () => {
  const d = parseKTP(SAMPLE);
  it('reads labelled fields', () => {
    expect(d.provinsi).toBeUndefined(); // no colon on this line; label-less header is not a pair
    expect(d.nik).toBe('3174012345678901');
    expect(d.nama).toBe('BUDI SANTOSO');
    expect(d.alamat).toBe('JL. MERDEKA NO. 5');
    expect(d.rtRw).toBe('003/004');
    expect(d.kelDesa).toBe('GUNUNG');
    expect(d.kecamatan).toBe('KEBAYORAN BARU');
    expect(d.agama).toBe('ISLAM');
    expect(d.pekerjaan).toBe('KARYAWAN SWASTA');
    expect(d.kewarganegaraan).toBe('WNI');
  });
  it('splits place and date of birth', () => {
    expect(d.tempatLahir).toBe('JAKARTA');
    expect(d.tanggalLahir).toBe('17-08-1990');
  });
  it('keeps status and normalises berlaku hingga', () => {
    expect(d.statusPerkawinan).toBe('BELUM KAWIN');
    expect(d.berlakuHingga).toBe('SEUMUR HIDUP');
  });
  it('normalises gender', () => expect(d.jenisKelamin).toBe('LAKI-LAKI'));
});

describe('parseKTP fallbacks', () => {
  it('finds a 16-digit NIK without a label', () => {
    expect(parseKTP('KARTU TANDA PENDUDUK\n3174012345678901\nsomething').nik).toBe('3174012345678901');
  });
  it('finds a NIK split by spaces', () => {
    expect(parseKTP('3174 0123 4567 8901').nik).toBe('3174012345678901');
  });
  it('does not mistake a short number or a date for a NIK', () => {
    expect(parseKTP('Tanggal 17-08-1990 RT 001').nik).toBeUndefined();
    expect(parseKTP('No 12345').nik).toBeUndefined();
  });
  it('accepts a 13-15 digit number as a NIK candidate (OCR may drop digits) but not 12 or fewer', () => {
    expect(parseKTP('317401234567890').nik).toBe('317401234567890');
    expect(parseKTP('317401234567').nik).toBeUndefined();
  });
  it('falls back to the longest uppercase line for the name', () => {
    expect(parseKTP('PROVINSI JAWA\nAHMAD FAUZI RAHMAN\nBUDI').nama).toBe('AHMAD FAUZI RAHMAN');
  });
  it('detects gender, religion, marital status and citizenship from free text', () => {
    const r = parseKTP('perempuan\nkristen\ncerai hidup\nWNA');
    expect(r.jenisKelamin).toBe('PEREMPUAN');
    expect(r.agama).toBe('KRISTEN');
    expect(r.statusPerkawinan).toBe('CERAI');
    expect(r.kewarganegaraan).toBe('WNA');
  });
  it('"belum kawin" is not reported as "kawin"', () => {
    expect(parseKTP('belum kawin').statusPerkawinan).toBe('BELUM KAWIN');
    expect(parseKTP('kawin').statusPerkawinan).toBe('KAWIN');
  });
  it('reads RT/RW and date from free text', () => {
    const r = parseKTP('RT RW 003 / 004\nlahir 17/08/1990');
    expect(r.rtRw).toBe('003/004');
    expect(r.tanggalLahir).toBe('17/08/1990');
  });
  it('strips stray separators from values', () => {
    expect(parseKTP('Nama : . BUDI -').nama).toBe('BUDI');
  });
  it('returns an empty object for empty text', () => expect(parseKTP('')).toEqual({}));
});
