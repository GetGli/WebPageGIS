import json
import os
import urllib.request


ORIGIN = [107.5425, -6.8722]
ORIGIN_NAME = "Alun-Alun Cimahi"
DESTINATIONS = [
    ("kopi-tuku-cimahi", "Kopi Tuku Cimahi Tengah", [107.5458, -6.8764]),
    ("braga-permai", "Braga Permai Bandung", [107.6093, -6.9175]),
    ("sudirman-street", "Sudirman Street Day & Night Market", [107.5969, -6.9182]),
    ("paskal-food-market", "Paskal Food Market", [107.5936, -6.9154]),
    ("gedung-sate-cafe", "Kawasan Kuliner Gedung Sate", [107.6187, -6.9025]),
    ("dago-pakar-cafe", "Cafe Kawasan Dago Atas", [107.6152, -6.8679]),
    ("cihampelas-walk", "Kuliner Cihampelas Walk", [107.6048, -6.8938]),
    ("punclut-lereng", "Wisata Kuliner Punclut", [107.6225, -6.8431]),
    ("lengkong-kecil", "Kuliner Malam Lengkong Kecil", [107.6134, -6.9248]),
    ("alun-alun-bandung", "Kawasan Kuliner Alun-Alun Bandung", [107.6071, -6.9218]),
]


def fetch_osrm_route(origin, destination):
    url = (
        "https://router.project-osrm.org/route/v1/driving/"
        f"{origin[0]},{origin[1]};{destination[0]},{destination[1]}"
        "?overview=full&geometries=geojson&steps=false"
    )
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "GIS-Student-Project/1.0"}
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        payload = json.loads(response.read().decode("utf-8"))

    if payload.get("code") != "Ok" or not payload.get("routes"):
        raise RuntimeError(f"OSRM gagal mengambil rute ke {destination}")

    route = payload["routes"][0]
    return (
        route["geometry"]["coordinates"],
        route["distance"],
        route["duration"]
    )


def main():
    features = []
    for route_id, name, destination in DESTINATIONS:
        print(f"Mengambil rute: {name}")
        coordinates, distance_m, duration_s = fetch_osrm_route(ORIGIN, destination)
        features.append({
            "type": "Feature",
            "properties": {
                "id": route_id,
                "name": name,
                "origin_name": ORIGIN_NAME,
                "destination_name": name,
                "distance_m": round(distance_m, 1),
                "duration_s": round(duration_s, 1),
                "vertex_count": len(coordinates)
            },
            "geometry": {
                "type": "LineString",
                "coordinates": coordinates
            }
        })

    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    output_dir = os.path.join(project_root, "data")
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "rute-cimahi-bandung.geojson")

    with open(output_path, "w", encoding="utf-8") as output_file:
        json.dump(
            {"type": "FeatureCollection", "features": features},
            output_file,
            ensure_ascii=False,
            indent=2
        )

    print(f"Berhasil membuat {output_path} dengan {len(features)} rute.")


if __name__ == "__main__":
    main()
