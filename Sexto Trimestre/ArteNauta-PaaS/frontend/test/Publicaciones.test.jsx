import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Swal from "sweetalert2";
import Publicaciones from "../src/components/paneles/ModulosAdmin/Publicaciones";

jest.mock("sweetalert2", () => ({ __esModule: true, default: { fire: jest.fn() } }));

const publicaciones = [
    { id_publicacion: 1, titulo: "Atardecer", descripcion: "Paisaje", fecha_publicacion: "2026-01-10", totalLikes: 5 },
];

describe("Módulo Publicaciones", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => publicaciones });
    });

    test("muestra las publicaciones obtenidas de la API", async () => {
        render(<Publicaciones />);
        expect(await screen.findByText("Atardecer")).toBeInTheDocument();
        expect(screen.getByText("5")).toBeInTheDocument();
    });

    test("ordena por likes al pulsar el filtro", async () => {
        render(<Publicaciones />);
        fireEvent.click(screen.getByText("Más Likes"));
        await waitFor(() =>
            expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining("ordenLikes=desc"), expect.anything()),
        );
    });

    test("elimina una publicación cuando se confirma", async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: true });
        render(<Publicaciones />);
        await screen.findByText("Atardecer");
        fireEvent.click(screen.getByTitle("Eliminar publicación"));
        await waitFor(() => expect(screen.queryByText("Atardecer")).not.toBeInTheDocument());
    });
});
