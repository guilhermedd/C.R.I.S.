import { getCharacter } from "~/services/resources";
import { useState, useEffect } from "react";

export default async function Character( characterId: string ) {
    const [character, setCharacter] = useState(null);

    useEffect(() => {
        async function fetchCharacter() {
            const character = await getCharacter(characterId);
            

            setCharacter(character);
        }


        fetchCharacter();
    }, [characterId]);


    return(
        <header className="sticky top-0 z-50 w-full
                       bg-zinc-950/95 backdrop-blur-md
                       border-b border-zinc-800">
            <div className="flex flex-col items-center grid-2 gap-9">
                <h1 className="text-2xl font-bold">{character.name}</h1>
            </div>
        </header>
    )
}