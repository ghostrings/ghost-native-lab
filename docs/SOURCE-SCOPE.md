# Source scope and distribution

The source of the accounting model is the project-provided V6.0 development suite: its V5.4 curve and threshold models and V5.9 native-pool model. Those functions are adapted to run in a modern browser by removing Node-only hashing helpers and internal fixture-environment checks that are not needed for pure arithmetic. The new demo wrapper maintains simulated balances, state and histories. The retained integer results are regression tested.

This ZIP includes newly prepared documentation, SVG graphics, a standalone local UI, deterministic model source and sanitized derived metrics. It does not include third-party package archives, vendor program source, original private application archives, program binaries, proof parameters, raw runtime reports, local filesystem paths, wallet addresses, private keys or signing logic. No third-party affiliation, endorsement, security audit or production approval is asserted.

The project owner must confirm publication rights and choose an appropriate license before making the repository public or granting redistribution rights. No open-source license is inferred from the source archives. Absence of a license grant is not permission to redistribute others' code. Review the files and project ownership before publication.

The V6.0 public packaging adds a Node loopback server, CLI, build, checksum verification, data download links, regression tests and browser screenshots. The four supplied arithmetic/scenario modules and all published reference data are unchanged. Original archive hashes are recorded in [provenance](../provenance/README.md). No license has been assigned by the packaging process.
