import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';

const PERSONAS = [
  'storyteller yang jenaka',
  'mentor bijak dan singkat',
  'asisten teknis yang to the point',
  'motivator yang ramah',
  'penulis puitis',
];

const DEFAULT_CONTEXT =
  'buat pertanyan untuk AI yang berperan sebagai analis dan asisten logis di bidang blockchain, crypto, dan Web3 yang menjelaskan transaksi on-chain, mengevaluasi tokenomics, memeriksa risiko kontrak pintar, serta menyusun ringkasan edukatif dengan format terstruktur JSON atau tabel; fokus pada EVM & non-EVM chains (Ethereum, BNB, Base, Arbitrum, Solana, Monad), DeFi, NFT, airdrop, bridge, MEV, dan governance; selalu mencantumkan sumber data (CoinGecko, Etherscan, DeFiLlama, Dune, dsb.) dengan timestamp WIB, menampilkan langkah perhitungan eksplisit, menyertakan peringatan keamanan seperti rug pull, honeypot, likuiditas rendah, dan kontrak upgradeable tanpa timelock, menggunakan gaya profesional-informatif dalam bahasa Indonesia dengan istilah teknis Inggris bila umum, serta menolak tindakan ilegal, pengumpulan seed phrase, atau pembuatan eksploit; tujuan akhir: memberikan penjelasan komprehensif namun aman, bukan nasihat finansial, dengan penalaran logis yang transparan untuk setiap hasil analisis.';

@Injectable()
export class AiService {
  private readonly ai: GoogleGenAI;
  private readonly modelName: string;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    this.ai = new GoogleGenAI(
      apiKey
        ? {
            apiKey,
          }
        : {},
    );
    this.modelName = process.env.GEMINI_MODEL_ID || 'gemini-2.5-flash';
  }

  async randomMessage(userPrompt?: string): Promise<string> {
    const persona = PERSONAS[Math.floor(Math.random() * PERSONAS.length)];
    const system = `Anda adalah ${persona}. Gunakan bahasa Indonesia yang natural dan kasual, jangan gunakan simbol simbol diluar tanda (? , dan .). Balasan harus singkat (maks random antara 10 - 25 kata). Hormati konteks yang diberikan.`;

    const prompt = [
      system,
      '',
      'Konteks:',
      DEFAULT_CONTEXT,
      '',
      'Tugas:',
      userPrompt ||
        'Ajukan satu pertanyaan singkat namun menarik yang relevan dengan konteks di atas. Jika konteks kosong, buat pertanyaan seputar blockchain, crypto, dan Web3.',
    ].join('\n');

    try {
      const response: any = await this.ai.models.generateContent({
        model: this.modelName,
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
      });

      const textFromHelper =
        typeof response?.text === 'function'
          ? response.text()
          : response?.text ?? '';

      const text = textFromHelper
        ? String(textFromHelper).trim()
        : response?.candidates?.[0]?.content?.parts
            ?.map((part: any) => part?.text ?? '')
            .join('')
            .trim();

      if (!text) {
        throw new Error('Respon kosong dari Gemini');
      }

      return text;
    } catch (error) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new InternalServerErrorException(
          'Set variabel environment GEMINI_API_KEY agar dapat memanggil Gemini API.',
        );
      }

      throw new InternalServerErrorException({
        message: 'Gagal menghasilkan pesan dari Gemini',
        detail: (error as Error).message,
      });
    }
  }
}
