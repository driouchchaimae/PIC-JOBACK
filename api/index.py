

import os
import json
from http.server import BaseHTTPRequestHandler
from thermo.group_contribution.joback import Joback


class handler(BaseHTTPRequestHandler):

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length))

            access_key = os.environ.get("PIC_ACCESS_KEY")

            if not access_key or data.get("key") != access_key:
                return self.send_json(401, {
                    "error": "Clé d'accès incorrecte."
                })

            action = data.get("action")

            if action == "login":
                return self.send_json(200, {
                    "success": True,
                    "message": "Connexion réussie."
                })

            if action != "calculate":
                return self.send_json(400, {
                    "error": "Action invalide."
                })

            smiles = data.get("smiles", "").strip()

            if not smiles:
                return self.send_json(400, {
                    "error": "Veuillez entrer une structure SMILES."
                })

            molecule = Joback(smiles)

            if molecule.status != "OK":
                return self.send_json(422, {
                    "error": "Reconnaissance incomplète ou incertaine.",
                    "status": str(molecule.status)
                })

            results = molecule.estimate(callables=False)
            Tb_K = results.get("Tb")

            if Tb_K is None:
                return self.send_json(422, {
                    "error": "Température d'ébullition indisponible."
                })

            Tb_C = Tb_K - 273.15

            return self.send_json(200, {
                "smiles": smiles,
                "Tb_K": round(Tb_K, 2),
                "Tb_C": round(Tb_C, 2),
                "method": "Joback",
                "pressure": "Environ 1 atm",
                "status": "OK",
                "type": "Estimation empirique"
            })

        except Exception as error:
            return self.send_json(500, {
                "error": "Impossible d'effectuer la prédiction.",
                "detail": str(error)
            })

    def send_json(self, status, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
