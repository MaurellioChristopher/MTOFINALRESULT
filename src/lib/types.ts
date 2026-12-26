export type StatusSeleksi = "lolos" | "tidak";

export interface DataPeserta {
  nama: string;
  email: string;
  status: StatusSeleksi;
  divisi?: string;
  nim?: string;
}

export type HasilCekApi =
  | {
      hasil: "lolos";
      nama: string;
      email: string;
      divisi?: string;
    }
  | {
      hasil: "tidak";
      nama: string;
      email: string;
    }
  | {
      hasil: "tidak_ditemukan";
      email: string;
    }
  | {
      hasil: "perlu_pembeda";
      email: string;
      pesan: string;
      pembedaSalah?: boolean;
    }
  | {
      hasil: "error";
      pesan: string;
    };
