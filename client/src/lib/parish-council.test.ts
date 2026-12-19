import { describe, expect, it } from "vitest";
import { hasSameOrigin, validateBody } from "../../../server/submit";

function validVote() {
  return {
    form_type: "parish_council_vote",
    voter_first_name: "Jane",
    voter_last_name: "Parishioner",
    candidate_1: "David Dolan",
    candidate_2: "Bonnie Josten",
    candidate_3: "Josh Kauffman",
    comments: "",
  };
}

describe("parish council vote validation", () => {
  it("accepts three distinct candidates", () => {
    expect(validateBody(validVote())).toMatchObject({
      tab: "Parish Council Voting",
    });
  });

  describe("form submission routing", () => {
    it("accepts requests redirected between canonical site hosts", () => {
      expect(
        hasSameOrigin({
          method: "POST",
          headers: {
            host: "www.stthereserapidcity.org",
            origin: "https://stthereserapidcity.org",
          },
        })
      ).toBe(true);
    });

    it("routes supper volunteer and lector submissions to named worksheets", () => {
      expect(
        validateBody({
          form_type: "supper-volunteer",
          full_name: "Jane Parishioner",
          email: "jane@example.com",
          signup_mode: "willing",
        }).tab
      ).toBe("Get Involved");

      expect(
        validateBody({
          form_type: "lector",
          from_name: "Jane Parishioner",
          from_email: "jane@example.com",
          sunday_mass: "Saturday 4:30 PM",
        }).tab
      ).toBe("Lector Signup");
    });
  });

  it("rejects duplicate candidates", () => {
    const vote = validVote();
    vote.candidate_3 = vote.candidate_1;

    expect(validateBody(vote).error).toBe(
      "Please select three different candidates."
    );
  });

  it("requires a first and last name", () => {
    const vote = validVote();
    delete (vote as Partial<typeof vote>).voter_last_name;

    expect(validateBody(vote).error).toBe(
      "Please complete all required fields."
    );
  });
});
