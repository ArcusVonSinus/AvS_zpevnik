import React from "react";
import { Link } from "react-router-dom";

export default function Source() {
  return (
    <section className="library">
      <h1>Zdrojový kód a licence</h1>
      <a href="/source.tar.gz" download>Stáhnout zdrojový kód této verze zdarma (.tar.gz)</a>
      <p>
        Původní <a href="https://github.com/JRadl/zpevnik">Zpěvník</a> © Jakub Rádl a další přispěvatelé.
        Úpravy © 2026 Ondřej Bouchala. Dne 30. 12. 2026 přidal podporu Cloudflare Pages,
        úložiště R2 a offline úpravy písní.
      </p>
      <p>
        Program můžete upravovat a dále šířit podle licence GNU Affero General Public License
        verze 3. V rozsahu povoleném zákonem je poskytován bez záruky.
      </p>
      <a href="/license.txt">Plné znění GNU AGPL v3</a>
      <a href="https://github.com/ArcusVonSinus/AvS_zpevnik">GitHub této verze</a>
      <p><Link to="/">Zpět do zpěvníku</Link></p>
    </section>
  );
}
