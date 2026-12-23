// Aviso de que o site não é oficial e de onde vêm as regras
export default function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-800 bg-zinc-950 pb-16 text-sm text-zinc-400 sm:pb-0 print:hidden">
      <div className="mx-auto max-w-[90rem] space-y-1 px-6 py-6">
        <p>
          C.R.I.S. é um projeto de fãs, não oficial. Ordem Paranormal pertence aos seus autores e à Jambô Editora.
        </p>
        <p>
          As regras aparecem resumidas; para jogar, tenha os livros.{" "}
          <a href="https://jamboeditora.com.br" target="_blank" rel="noreferrer" className="text-white underline underline-offset-2">
            Jambô Editora
          </a>
        </p>
      </div>
    </footer>
  );
}
