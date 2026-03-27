// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract TalukDAO {
    enum ProposalStatus {
        Active,
        Trending,
        Completed
    }

    struct Proposal {
        string id;
        string title;
        string taluk;
        string description;
        uint256 createdAt;
        int256 score;
        ProposalStatus status;
        address author;
    }

    Proposal[] public proposals;
    uint256 public constant DECAY_WINDOW_DAYS = 100;
    uint256 public constant DECAY_FACTOR_PER_DAY = 1; // linear decay of 1% per day for 100 days
    mapping(string => mapping(address => bool)) public hasVotedByProposal;
    mapping(address => bool) public moderators;
    address public owner;

    event ProposalCreated(string proposalId, address indexed author);
    event ProposalVoted(string proposalId, address indexed voter, int8 delta);
    event ProposalStatusUpdated(string proposalId, ProposalStatus status);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier onlyModerator() {
        require(moderators[msg.sender] || msg.sender == owner, "Not moderator");
        _;
    }

    constructor() {
        owner = msg.sender;
        moderators[msg.sender] = true;
    }

    function setModerator(address account, bool value) external onlyOwner {
        moderators[account] = value;
    }

    function createProposal(
        string calldata proposalId,
        string calldata title,
        string calldata taluk,
        string calldata description
    ) external {
        proposals.push(
            Proposal({
                id: proposalId,
                title: title,
                taluk: taluk,
                description: description,
                createdAt: block.timestamp,
                score: 0,
                status: ProposalStatus.Active,
                author: msg.sender
            })
        );
        emit ProposalCreated(proposalId, msg.sender);
    }

    function getProposalCount() external view returns (uint256) {
        return proposals.length;
    }

    function getDecayedScore(string calldata proposalId) external view returns (int256) {
        for (uint256 i = 0; i < proposals.length; i++) {
            if (keccak256(bytes(proposals[i].id)) == keccak256(bytes(proposalId))) {
                Proposal memory proposal = proposals[i];
                uint256 ageSeconds = block.timestamp - proposal.createdAt;
                uint256 ageDays = ageSeconds / 1 days;

                if (ageDays >= DECAY_WINDOW_DAYS) {
                    return 0;
                }

                int256 effective = (proposal.score * int256(DECAY_WINDOW_DAYS - ageDays)) / int256(DECAY_WINDOW_DAYS);
                return effective;
            }
        }
        revert("Proposal not found");
    }

    function vote(string calldata proposalId, int8 delta) external {
        require(delta == 1 || delta == -1, "Invalid delta");
        require(!hasVotedByProposal[proposalId][msg.sender], "Duplicate vote");
        hasVotedByProposal[proposalId][msg.sender] = true;
        for (uint256 i = 0; i < proposals.length; i++) {
            if (keccak256(bytes(proposals[i].id)) == keccak256(bytes(proposalId))) {
                proposals[i].score += delta;
                emit ProposalVoted(proposalId, msg.sender, delta);
                return;
            }
        }
        revert("Proposal not found");
    }

    function setProposalStatus(string calldata proposalId, ProposalStatus status) external onlyModerator {
        for (uint256 i = 0; i < proposals.length; i++) {
            if (keccak256(bytes(proposals[i].id)) == keccak256(bytes(proposalId))) {
                proposals[i].status = status;
                emit ProposalStatusUpdated(proposalId, status);
                return;
            }
        }
        revert("Proposal not found");
    }
}
