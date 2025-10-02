'use client'
import { useState, useEffect, FormEvent } from "react";

export default function Game() {
  const backgroundPath = "/backgroundImages/bg-image.png";
  const [totalPlayers, setTotalPlayers] = useState<number | null>(null);
  const [totalPlayersInput, setTotalPlayersInput] = useState<string>("");
  const [impostorCount, setImpostorCount] = useState<number | null>(null);
  const [impostorInput, setImpostorInput] = useState<string>("");
  const [showFilenameForImpostors, setShowFilenameForImpostors] = useState<boolean>(false);
  const [showBlurredForImpostors, setShowBlurredForImpostors] = useState<boolean>(false);
  const [playerNum, setPlayerNum] = useState<string>("");
  const [impostors, setImpostors] = useState<number[]>([]);
  const [chosenImage, setChosenImage] = useState<string | null>(null);
  const [chosenFilename, setChosenFilename] = useState<string | null>(null);
  const [showFullPreview, setShowFullPreview] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);

  useEffect(() => {
    const fetchImagesAndAssign = async () => {
      try {
        const res = await fetch("/api/images");
        const imgs: string[] = await res.json();
        if (imgs.length > 0 && totalPlayers && impostorCount !== null) {
          const impostorSet = new Set<number>();
          while (impostorSet.size < impostorCount) {
            impostorSet.add(Math.floor(Math.random() * totalPlayers) + 1);
          }
          setImpostors([...impostorSet]);

          const randomImg = imgs[Math.floor(Math.random() * imgs.length)];
          setChosenImage(randomImg);
          setChosenFilename(randomImg.split("/").pop() || "");
        }
      } catch (err) {
        console.error("Failed to load images", err);
      }
    };

    if (totalPlayers && impostorCount !== null && impostors.length === 0) {
      fetchImagesAndAssign();
    }
  }, [totalPlayers, impostorCount, impostors.length]);

  const handleTotalPlayersSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = parseInt(totalPlayersInput, 10);
    if (num > 1) setTotalPlayers(num);
  };

  const handleImpostorSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = parseInt(impostorInput, 10);
    if (totalPlayers && num >= 1 && num < totalPlayers) setImpostorCount(num);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = parseInt(playerNum, 10);
    if (totalPlayers && num >= 1 && num <= totalPlayers) setSubmitted(true);
  };

  const handleNextPlayer = () => {
    setPlayerNum("");
    setSubmitted(false);
  };

  const handleShowFullImage = async () => {
    if (!chosenImage) {
      try {
        const res = await fetch('/api/images');
        const imgs: string[] = await res.json();
        if (imgs.length > 0) {
          const randomImg = imgs[Math.floor(Math.random() * imgs.length)];
          setChosenImage(randomImg);
          setChosenFilename(randomImg.split('/').pop() || '');
        }
      } catch (err) {
        console.error('Failed to load images for preview', err);
      }
    }
    setShowFullPreview(true);
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-screen p-6 text-center overflow-y-auto">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-cover bg-center opacity-90"
        style={{ backgroundImage: `url(${backgroundPath})` }}
      />
      {!totalPlayers ? (
        <form
          onSubmit={handleTotalPlayersSubmit}
          className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center text-center"
        >
          <h1 className="text-xl font-bold mb-4">Set Total Number of Players</h1>
          <input
            type="number"
            min="2"
            value={totalPlayersInput}
            onChange={(e) => setTotalPlayersInput(e.target.value)}
            className="border rounded p-2 w-full mb-4 text-center"
          />
          <button
            type="submit"
            className="bg-green-500 text-white rounded-xl px-4 py-2 hover:bg-green-600"
          >
            Confirm Players
          </button>
        </form>
      ) : impostorCount === null ? (
        <form
          onSubmit={handleImpostorSubmit}
          className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center text-center"
        >
          <h1 className="text-xl font-bold mb-4">Set Number of Impostors</h1>
          <input
            type="number"
            min="1"
            max={totalPlayers - 1}
            value={impostorInput}
            onChange={(e) => setImpostorInput(e.target.value)}
            className="border rounded p-2 w-full mb-4 text-center"
          />
          <label className="flex items-center justify-center mb-4">
            <input
              type="checkbox"
              checked={showFilenameForImpostors}
              onChange={(e) => setShowFilenameForImpostors(e.target.checked)}
              className="mr-2"
            />
            Show filename to impostors instead of nothing
          </label>
          <label className="flex items-center justify-center mb-4">
            <input
              type="checkbox"
              checked={showBlurredForImpostors}
              onChange={(e) => setShowBlurredForImpostors(e.target.checked)}
              className="mr-2"
            />
            Show impostors a blurred version of the image
          </label>
          <button
            type="submit"
            className="bg-purple-500 text-white rounded-xl px-4 py-2 hover:bg-purple-600"
          >
            Confirm Impostors
          </button>
        </form>
      ) : !submitted ? (
        <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md flex flex-col items-center text-center">
          <h1 className="text-xl font-bold mb-4">Enter Your Player Number (1-{totalPlayers})</h1>
          <form onSubmit={handleSubmit} className="flex flex-col items-center w-full">
            <input
              type="number"
              value={playerNum}
              onChange={(e) => setPlayerNum(e.target.value)}
              className="border rounded p-2 w-full mb-4 text-center"
            />
            <button
              type="submit"
              className="bg-blue-500 text-white rounded-xl px-4 py-2 hover:bg-blue-600"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={handleShowFullImage}
              className="mt-3 bg-indigo-500 text-white rounded-xl px-4 py-2 hover:bg-indigo-600"
            >
              Show Full Image & Filename
            </button>
          </form>
          {showFullPreview && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="bg-white rounded-2xl p-6 max-w-3xl w-full text-center">
                <div className="flex justify-between items-start">
                  <h2 className="text-lg font-bold">Full Image Preview</h2>
                  <button
                    onClick={() => setShowFullPreview(false)}
                    className="text-gray-600 hover:text-gray-900"
                    aria-label="Close preview"
                  >
                    ✕
                  </button>
                </div>
                <div className="mt-4">
                  {chosenImage ? (
                    <img src={chosenImage} alt={chosenFilename || 'Preview'} className="mx-auto rounded-md max-h-[60vh]" />
                  ) : (
                    <p className="italic">Loading image...</p>
                  )}
                </div>
                {chosenFilename && <p className="mt-4 text-sm text-gray-700">Filename: {chosenFilename}</p>}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center text-center w-full max-w-md">
          {impostors.includes(parseInt(playerNum, 10)) ? (
            <>
              {showFilenameForImpostors && chosenFilename ? (
                <p className="text-lg font-semibold mb-4">
                  You are an impostor! This file name is your only clue: {chosenFilename}
                </p>
              ) : showBlurredForImpostors && chosenImage ? (
                <div>
                  <p className="text-lg font-semibold mb-4">
                    You are an impostor! You see only a blurred image.
                  </p>
                  <img
                    src={chosenImage}
                    alt="Game blurred"
                    className="rounded-xl shadow-md max-h-[400px] mb-4 mx-auto"
                    style={{ filter: 'blur(20px)' }}
                  />
                </div>
              ) : (
                <p className="text-lg font-semibold mb-4">
                  You are an impostor! No image for you.
                </p>
              )}
            </>
          ) : (
            chosenImage && (
              <img
                src={chosenImage}
                alt="Game"
                className="rounded-xl shadow-md max-h-[400px] mb-4 mx-auto"
              />
            )
          )}
          <button
            onClick={handleNextPlayer}
            className="bg-gray-500 text-white rounded-xl px-4 py-2 hover:bg-gray-600"
          >
            Next Player
          </button>
        </div>
      )}
    </div>
  );
}
