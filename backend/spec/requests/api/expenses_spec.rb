require 'rails_helper'

RSpec.describe "Api::Expenses", type: :request do
  let!(:food_category) { Category.create!(name: "Food") }
  let!(:transport_category) { Category.create!(name: "Transport") }

  describe "GET /api/expenses" do

    context "when expenses exist" do
      it "returns all expenses with category information" do
        Expense.create!(
          description: "Lunch",
          amount: 100.00,
          category: food_category,
          date: Date.today
        )

        Expense.create!(
          description: "Taxi",
          amount: 50.00,
          category: transport_category,
          date: Date.today
        )

        get "/api/expenses"

        expect(response).to have_http_status(:success)
        json = JSON.parse(response.body)

        expect(json.length).to eq(2)
        expect(json.first).to include("id", "description", "amount", "category", "date")
      end
    end

    context "when ordering by expense date" do
      it "returns expenses in descending order by date" do
        older_date = Expense.create!(
          description: "Old Expense",
          amount: 100.00,
          category: food_category,
          date: Date.new(2024, 1, 1)
        )

        newer_date = Expense.create!(
          description: "New Expense",
          amount: 100.00,
          category: food_category,
          date: Date.new(2024, 2, 1)
        )

        get "/api/expenses"

        json = JSON.parse(response.body)

        expect(json.first["id"]).to eq(newer_date.id)
        expect(json.last["id"]).to eq(older_date.id)
      end
    end

  end

  describe "POST /api/expenses" do
    context "with valid parameters" do
      let(:valid_params) do
        {
          expense: {
            description: "Team Lunch",
            amount: 150.50,
            category_id: food_category.id,
            date: Date.today
          }
        }
      end

      it "creates a new expense" do
        expect {
          post "/api/expenses", params: valid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)

        json = JSON.parse(response.body)
        expect(json["description"]).to eq("Team Lunch")
        expect(json["amount"]).to eq(150.5)
      end
    end

    context "with invalid parameters" do
      it "does not create an expense with negative amount" do
        invalid_params = {
          expense: {
            description: "Invalid expense",
            amount: -100.00,
            category_id: food_category.id,
            date: Date.today
          }
        }

        expect {
          post "/api/expenses", params: invalid_params, as: :json
        }.not_to change(Expense, :count)

        expect(response).to have_http_status(:unprocessable_entity)
      end

      it "does not create an expense with empty description" do
        invalid_params = {
          expense: {
            description: "",
            amount: 100.00,
            category_id: food_category.id,
            date: Date.today
          }
        }

        expect {
          post "/api/expenses", params: invalid_params, as: :json
        }.not_to change(Expense, :count)

        expect(response).to have_http_status(:unprocessable_entity)
      end
    end
  end
end